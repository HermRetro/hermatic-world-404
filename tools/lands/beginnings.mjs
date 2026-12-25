// Where she sets out in a land: a place, an opening at an edge, a campfire, or the first floor there is.
import {
  solid,
  ledge,
  water,
  climb,
  colOf,
  rowOf,
  leftOf,
  topOf,
  size,
} from '../../src/lands/kit/tiles.js'
import { hang, stand, swim } from './walker.mjs'

/**
 * @param {any} def
 * @param {any} land
 * @param {any} plane
 * @param {Uint8Array} goal the squares that could hold her, marked 1
 */
export function beginnings(def, land, plane, goal) {
  const { cols, rows, owner } = land.sheet
  const { col0, row0 } = land
  const spots = [...goal.keys()].filter((i) => goal[i] === 1)

  // From a place in the air she comes down on whatever is below it.
  function drop(x, y) {
    const c = colOf(x) - col0
    let r = rowOf(y - 1) - row0
    if (c < 0 || c >= cols || r < 0) throw Error(x + ',' + y + ' is outside of ' + def.id)
    const bits = (row) => plane.bitsAt(col0 + c, row0 + row)
    while (r + 1 < rows && !(bits(r + 1) & (solid | ledge)) && !(bits(r) & (water | climb))) r++
    const kind = bits(r) & water ? swim : bits(r) & climb ? hang : stand
    const place = { x: Math.round(x), y: topOf(row0 + r + 1), kind }
    if (kind !== stand) return place
    // Natural ground rolls a little above and below its squares.
    for (const v of Array.from({ length: 25 }, (_, n) => place.y - 12 + n))
      if (plane.filled(place.x, v, v + 1) || plane.boards(place.x, v)) return { ...place, y: v }
    return place
  }
  const place = (i) => drop(leftOf(col0 + (i % cols)) + size / 2, topOf(row0 + Math.floor(i / cols) + 1))

  /**
   * Places on the longest floor of a room she has not been to, its middle first. Once she has been in the room only
   * a floor of some length counts. An empty list if there is none.
   */
  function floorsOf(n, been = (/** @type {number} */ _) => false) {
    let long = []
    let run = []
    let known = false
    for (const i of spots) {
      if (owner[i] !== n) continue
      known ||= been(i)
      run = been(i) ? [] : run.at(-1) === i - 1 && i % cols ? [...run, i] : [i]
      if (run.length > long.length) long = run
    }
    if (long.length < (known ? 8 : 3)) return []
    return [0.5, 0.25, 0.75, 0.1, 0.9].map((u) => place(long[Math.floor(u * long.length)]))
  }

  function setOut(from) {
    if (Array.isArray(from)) return drop(...from)
    if (from && /^-?[\d.]+,/.test(from)) return drop(...from.split(',').map(Number))
    if (from) {
      const edge = {
        left: (i) => i % cols,
        right: (i) => cols - 1 - (i % cols),
        top: (i) => i,
        bottom: (i) => -i,
      }[from]
      if (!edge) throw Error('--from takes x,y or left, right, top, bottom')
      return place(spots.sort((a, b) => edge(a) - edge(b))[0])
    }
    const fire = land.things.find((it) => it.kind.camp || /camp|fire/.test(it.name))
    if (fire) return drop(fire.homeX, fire.homeY)
    const own = [...def.rooms.keys()].map((n) => floorsOf(n)[0]).find(Boolean)
    if (!own) throw Error(def.id + ' has no floor to stand on')
    return own
  }
  return { setOut, floorsOf }
}
