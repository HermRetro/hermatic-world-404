// The ground: whether it holds together, what boards hang from, and passages she does not fit through.
import { climb, ledge, leftOf, solid, thorn, topOf, veil, water } from '../../../src/lands/kit/tiles.js'
import { around, clumps, runs } from './site.mjs'
import { count } from './text.mjs'

/**
 * Ground has to be part of the world's ground. A rock between two tunnels is an island on paper only: it is
 * large, and other ground is close below it. What a rope, boards or a door hold is a matter of taste. The rocks
 * of a land in the sky go on below its lowest row, where clouds hide them: such a land says `sinks: true`. What the
 * look of a land paints under ground to carry it stands in `look.stands`, by the squares it begins in or under.
 */
export function islands(site, tell) {
  const { land, rows, inside, firm, is, at, fixed } = site
  const ground = (c, r) => firm(c, r) || is(c, r, veil)
  const holder = (c, r) => is(c, r, climb | ledge) || fixed(c, r)
  const stands = new Set(land.def.look?.stands?.map(String))
  const rooted = (squares) =>
    squares.some(
      (spot) =>
        [spot, ...around(...spot)].some((one) => stands.has(String(one))) ||
        (land.def.sinks && spot[1] === rows - 1) ||
        around(...spot).some((n) => !inside(...n) && firm(...n)),
    )
  const held = clumps(
    site,
    (c, r) => ground(c, r) || holder(c, r),
    (a, b) => (ground(...a) && ground(...b)) || a[0] === b[0] || !((at(...a) | at(...b)) & climb),
  )
  const kept = new Set(held.filter(rooted).flatMap((list) => list.map(String)))
  for (const own of clumps(site, ground)) {
    if (rooted(own)) {
      if (adrift(site, own))
        tell.spot(
          'island',
          false,
          ...own[0],
          'ground hangs alone at the lower edge of the land, with nothing painted below it (' +
            count(own.length, 'square') +
            ')',
        )
      continue
    }
    const part = new Set(own.map(String))
    const near = own.some(([c, r]) =>
      [2, 3, 4, 5].some((n) => !firm(c, r + 1) && firm(c, r + n) && !part.has(c + ',' + (r + n))),
    )
    if (own.length >= 40 && near) continue
    const long = count(own.length, 'square')
    if (!kept.has(String(own[0])))
      tell.spot('island', true, ...own[0], 'ground hangs in the air (' + long + ')')
    else if (own.length > 24)
      tell.spot(
        'island',
        false,
        ...own[0],
        'only a rope, boards or a door hold this ground (' + long + ')',
      )
  }
}

// What is solid below the last row of a land is only never painted. A block that touches the world nowhere else and
// has open squares on both sides there is seen hanging in the air.
function adrift({ w, land, rows, inside, open, firm }, own) {
  if (own.length >= 40 || land.def.sinks) return false
  const touching = own.filter((spot) => around(...spot).some((n) => !inside(...n) && firm(...n)))
  const part = new Set(own.map(String))
  const beside = (c, way) => {
    while (part.has(c + ',' + (rows - 1))) c += way
    return inside(c, rows - 1) && open(c, rows - 1)
  }
  if (!touching.length) return false
  return touching.every(
    ([c, r]) =>
      r === rows - 1 &&
      [c - 1, c + 1].every((next) => inside(next, r)) &&
      !w.plane.landAt(leftOf(land.col0 + c) + 8, topOf(land.row0 + rows) + 8) &&
      beside(c, -1) &&
      beside(c, 1),
  )
}

/** Boards are drawn with a bracket, a rope or a post at each end, if there is anything to fix them to. */
export function shelves({ rows, cols, firm, is }, tell) {
  const free = (c, r, dr, most) => {
    let n = 1
    while (n < most && !firm(c, r + dr * n)) n++
    return n === most
  }
  for (let r = 0; r < rows; r++)
    for (const { start, end } of runs(cols, (c) => is(c, r, ledge))) {
      const held = [...Array(end - start).keys()]
        .map((n) => start + n)
        .filter((c) => {
          if (is(c, r, climb) || firm(c, r - 1) || firm(c, r + 1)) return true
          if (c !== start && c !== end - 1) return false
          return firm(c === start ? c - 1 : c + 1, r) || !free(c, r, -1, 13) || !free(c, r, 1, 9)
        })
      const long = 'boards ' + count(end - start, 'square') + ' wide '
      if (!held.length) {
        tell.spot('boards', true, start, r, long + 'have nothing to hang from or stand on')
        continue
      }
      const last = [start - 7, ...held, end + 6]
      const slack = last.find((c, n) => n && c - last[n - 1] > 14)
      if (slack !== undefined)
        tell.spot(
          'boards',
          false,
          slack - 8,
          r,
          long + 'have nothing to hold them for more than 14 squares',
        )
    }
}

export function squeezes({ rows, cols, open, firm, is, near }, tell) {
  for (let r = 0; r < rows; r++)
    for (const { start, end } of runs(cols, (c) => open(c, r) && firm(c, r - 1) && firm(c, r + 1))) {
      const through = !firm(start - 1, r) && !firm(end, r)
      if (end - start < 2 && !through) continue
      if (is(start, r, thorn) || near(start, r, 0).length || near(end - 1, r, 0).length) continue
      const long = count(end - start, 'square') + ' long'
      tell.spot(
        'low',
        false,
        start,
        r,
        'a passage one square high (' + long + '), she needs two to crawl',
      )
    }
}

export function gaps({ rows, cols, open, firm, is }, tell) {
  for (let r = 1; r < rows; r++)
    for (let c = 0; c < cols; c++) {
      const hole = open(c, r) && open(c, r + 1) && firm(c - 1, r) && firm(c + 1, r)
      const level = open(c, r - 1) && open(c - 1, r - 1) && open(c + 1, r - 1)
      if (hole && level && !is(c, r, climb | water | ledge) && !is(c, r + 1, climb | ledge))
        tell.spot('gap', false, c, r, 'a gap one square wide in the floor')
    }
}

/**
 * Natural ground rises gently, but only out of natural ground. Beside a built floor a single square of it looks
 * like a slope and stops her.
 */
export function steps({ land, rows, cols, open, firm, inside }, tell) {
  const { stuff, bits, lean } = land.sheet
  const rock = (c, r, natural) => {
    const i = r * cols + c
    return inside(c, r) && !lean[i] && (bits[i] & solid) > 0 && land.natural(stuff[i]) === natural
  }
  for (let r = 2; r < rows; r++)
    for (let c = 0; c < cols; c++) {
      if (!rock(c, r, true) || [1, 2].some((up) => !open(c, r - up))) continue
      for (const [side, word] of [
        [-1, 'left'],
        [1, 'right'],
      ])
        if ([0, 1].every((up) => open(c + side, r - up)) && rock(c + side, r + 1, false))
          tell.spot(
            'step',
            false,
            c,
            r,
            'a natural step looks like a slope, but the built floor on its ' + word + ' makes it a wall',
          )
    }
}

/** Thorns wind her back to where she last stood firmly, so there has to be such a place. */
export function brambles(site, tell) {
  const { is, open, stands } = site
  for (const thorns of clumps(site, (c, r) => is(c, r, thorn))) {
    const seen = new Set()
    const list = thorns.map((spot) => [...spot, 0])
    let safe = false
    for (const [c, r, far] of list) {
      safe = stands(c, r) && thorns.every((t) => Math.hypot(t[0] - c, t[1] - r) >= 3)
      if (safe || far > 16) break
      for (const [i, j] of around(c, r)) {
        const key = i + ',' + j
        if (seen.has(key) || !open(i, j) || is(i, j, thorn)) continue
        seen.add(key)
        list.push([i, j, far + 1])
      }
    }
    if (!safe) tell.spot('thorns', true, ...thorns[0], 'thorns without safe ground before them')
  }
}
