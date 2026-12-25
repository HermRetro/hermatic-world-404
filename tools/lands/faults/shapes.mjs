// Parts with a shape of their own: pages of the land, pieces that move, and water that rises.
import { colOf, rowOf, leftOf, topOf, size } from '../../../src/lands/kit/tiles.js'
import { count } from './text.mjs'

const shown = (list) => (list.length ? list.join(', ') : 'none')

/** Pages that nobody shows, and pages that are asked for and were never drawn. */
export function pages({ w, land }, tell) {
  const { def } = land
  const drawn = [...land.pages.keys()]
  const say = (text, grave = true) => tell.room('page', grave, null, 0, 0, text)
  const more = drawn.filter((name) => name !== 'now' && name !== 'then')
  if (more.length && !def.page && !def.behind)
    say('has the pages ' + shown(more) + ', but no page(x, y, w, land) that says where they show')
  for (const name of Object.keys(def.look?.pages ?? {}))
    if (!land.pages.has(name)) say('look.pages has ' + name + ', but no room draws such a page', false)
  for (const it of land.things)
    for (const name of [it.page ?? []].flat())
      if (typeof name === 'string' && !land.pages.has(name))
        tell.thing('page', true, it, 'the thing ' + it.name + ' is on the page ' + name + noSuch(drawn))
  const asked = new Set()
  for (const room of def.rooms)
    for (const [u, v] of [
      [0.1, 0.1],
      [0.5, 0.5],
      [0.9, 0.9],
    ]) {
      const x = land.left + (room.at[0] + u) * 40 * size
      const y = land.top + (room.at[1] + v) * 20 * size
      const name = def.page?.(x, y, w, land)
      if (def.page) asked.add(name)
      if (def.behind) asked.add(def.behind(name ?? 'now', w, land))
    }
  for (const name of asked)
    if (name && !land.pages.has(name)) say('page or behind answers ' + name + noSuch(drawn))
}
const noSuch = (drawn) => ', but the land only has ' + shown(drawn)

const reaches = ({ cols, rows }, c0, r0, c1, r1) => c0 < 0 || r0 < 0 || c1 > cols || r1 > rows

/** Pieces: inside the land, not altogether in rock, and their chains on something. */
export function pieces(site, tell) {
  const { w, land, inside, firm } = site
  for (const it of land.things) {
    if (!it.shape || !it.rows || it.aboard || !Number.isFinite(it.x)) continue
    const [left, top] = [it.x - it.w / 2, it.y - it.h]
    const [c, r] = [colOf(left + 8) - land.col0, rowOf(top + 8) - land.row0]
    if (it.window) {
      const [c0, r0, wide, high] = it.window
      if (reaches(site, c0, r0, c0 + wide, r0 + high))
        tell.spot(
          'piece',
          true,
          c0,
          r0,
          'the window of the piece ' + it.name + ' reaches out of the land',
        )
    }
    const solid = it.rows.flatMap((row, j) =>
      [...row].flatMap((sign, i) => (/[#=%&@+/\\[\]]/.test(sign) ? [[c + i, r + j]] : [])),
    )
    // One with a path may come from anywhere.
    if (!it.path && solid.length && solid.every((spot) => !inside(...spot)))
      tell.spot('piece', true, c, r, 'the piece ' + it.name + ' begins outside of the land')
    else if (!it.window && solid.length && solid.every((spot) => inside(...spot) && firm(...spot)))
      tell.spot('piece', false, c, r, 'the piece ' + it.name + ' begins altogether in rock')
    for (const col of it.chains ?? []) {
      const x = Math.round(left + (col + 0.5) * size)
      let y = Math.round(top)
      while (y > top - 60 * size && !w.plane.filled(x, y - 1, y)) y -= 4
      if (col < 0 || col >= it.rows[0].length)
        tell.spot('piece', true, c, r, 'the piece ' + it.name + ' has no column ' + col + ' for a chain')
      else if (y <= top - 60 * size)
        tell.spot(
          'float',
          true,
          c + col,
          r,
          'the chain at column ' + col + ' of the piece ' + it.name + ' finds no roof',
        )
    }
  }
}

/** Water of a thing: its rectangles lie in the land, and there is something at their sides to hold it. */
export function basins(site, tell) {
  const { land, rows, firm, fixed, flooded, is, inside } = site
  const vessels = land.things.filter((it) => it.parts && it.rooms && it.kind?.paintsWater)
  // Where two waters meet, a gate or a mirror is in between, or they are one.
  const parts = vessels.flatMap((it) => it.parts)
  for (const it of vessels) {
    for (const [n, [c0, r0, c1, r1]] of it.parts.entries()) {
      const name = 'part ' + n + ' of the water ' + it.name
      if (c1 < c0 || r1 < r0) {
        tell.spot('water', true, c0, r0, name + ' has its corners the wrong way round')
        continue
      }
      if (reaches(site, c0, r0, c1 + 1, r1 + 1)) {
        tell.spot('water', true, c0, r0, name + ' reaches out of the land')
        continue
      }
      const holds = (c, r) =>
        !inside(c, r) ||
        firm(c, r) ||
        fixed(c, r) ||
        flooded(c, r) ||
        parts.some(([a, b, d, e]) => c >= a && c <= d && r >= b && r <= e)
      // The surface lies a little below the upper edge of its row.
      const line = Math.max(r0, Math.floor((it.level - topOf(land.row0)) / size))
      const wet = [...Array(Math.max(0, r1 - line + 1)).keys()].map((k) => line + k)
      for (const [c, side, dc] of [
        [c0, 'left', -1],
        [c1, 'right', 1],
      ]) {
        const out = wet.filter((r) => !firm(c, r) && !holds(c + dc, r))
        if (out.length)
          tell.spot(
            'water',
            false,
            c,
            out[0],
            name + ' ends in the open at its ' + side + ' side (' + count(out.length, 'square') + ')',
          )
      }
      if (it.two || r1 + 1 >= rows) continue
      const under = [...Array(c1 - c0 + 1).keys()]
        .map((k) => c0 + k)
        .filter((c) => !firm(c, r1) && !holds(c, r1 + 1))
      if (under.length && wet.length)
        tell.spot(
          'water',
          false,
          under[0],
          r1,
          name + ' has nothing under it (' + count(under.length, 'square') + ')',
        )
    }
  }
}
