import { fringeOf } from './fringe.js'
import { drift, speck } from './raster.js'

// Where one land touches another. The squares end at a straight line, the pictures do not: near it every pixel asks
// which of the two it looks like. Both lands ask the same question about the same place, so their pictures fit.

/**
 * `first` lies left of the line or above it, `second` right of it or below.
 * @typedef {{
 *   first: any, second: any, upright: boolean, line: number, from: number, to: number,
 *   wide: number, sky: number, middle: number, torn: number, hem?: string, tones?: string[] | { tones: string[], shows(w: any): number }[],
 * }} Border
 */

const usual = { wide: 44, sky: 180, middle: 0, torn: 0 }

const known = new WeakMap()
const none = []

/** The borders of a land, as `meet` found them last. */
export const bordersOf = (land) => known.get(land) ?? none

const overlap = (a, b, upright) =>
  upright
    ? [Math.max(a.top, b.top), Math.min(a.bottom, b.bottom)]
    : [Math.max(a.left, b.left), Math.min(a.right, b.right)]

/** Where one land ends and another begins, `first` to `second`, if they touch that way. */
function touching(first, second, upright) {
  const line = upright ? first.right : first.bottom
  const [from, to] = overlap(first, second, upright)
  if (line !== (upright ? second.left : second.top) || from >= to) return []
  return [{ first, second, upright, line, from, to }]
}

/** The same where only a piece of rock that goes on past `second` lies below `first`. Nobody sees a sky there. */
const joined = (first, second) =>
  fringeOf(second)
    .filter(({ joins }) => joins === first.id)
    .flatMap((piece) => touching(first, piece, false))
    .map((one) => ({ ...one, second, sky: 0 }))

/**
 * Finds out who touches whom among the lands that are raised, and only when that has changed since the last time.
 * `manners` says by their names what is special about two of them.
 */
export function neighbours() {
  let last = none
  return (lands, manners = {}) => {
    const all = [...lands].filter((land) => land.sheet)
    if (all.length === last.length && all.every((land, n) => land === last[n])) return
    last = all
    // The same borders stay the same, or their ground would be painted again.
    const old = all.flatMap(bordersOf)
    const before = (one) =>
      old.find(
        (b) =>
          b.first === one.first &&
          b.second === one.second &&
          b.upright === one.upright &&
          b.line === one.line,
      )
    const found = all
      .flatMap((a) =>
        all.flatMap((b) => [...touching(a, b, true), ...touching(a, b, false), ...joined(a, b)]),
      )
      .map((one) => before(one) ?? { ...usual, ...manners[one.first.id + ' ' + one.second.id], ...one })
    for (const land of all) {
      const own = found.filter(({ first, second }) => first === land || second === land)
      known.set(land, own)
    }
  }
}

/** Who lies on the other side. */
export const across = (border, land) => (border.first === land ? border.second : border.first)

const crumb = (n) => n >> 1

/** How far a place lies behind the line, and how far along it. */
export const placeOf = ({ upright, line }, x, y) => (upright ? [x - line, y] : [y - line, x])

/**
 * Whether a place looks like the second land and not like the first. Never farther from the line than
 * `wide`. With `whole` there are no stones and crumbs: in open air they would hang there.
 */
export function second(border, x, y, whole = false) {
  const { wide, from, to, torn } = border
  const [far, along] = placeOf(border, x, y)
  // Towards the ends of the line both lands come back to it: what lies beyond belongs to somebody else.
  const room = Math.max(0, Math.min(wide, along - from, to - 1 - along))
  if (far >= room) return true
  if (far <= -room) return false
  if (torn) {
    const tear = (drift(along / 40, 3, 17) - 0.5) * 1.3 + (drift(along / 11, 5, 18) - 0.5) * 0.5
    return (
      far >=
      Math.round(room * Math.max(-0.95, Math.min(0.95, tear))) +
        (speck(crumb(along), 1, 19) > 0.6 ? 1 : 0)
    )
  }
  const wave =
    (drift(x / 38, y / 38, 11) - 0.5) * 1.5 + (whole ? 0 : (drift(x / 13, y / 13, 12) - 0.5) * 0.7)
  const dust = whole ? 0 : (speck(crumb(x), crumb(y), 13) - 0.5) * 0.16
  const deep = far / room + wave + dust
  // A stone of the one in the earth of the other.
  const stone = !whole && Math.abs(deep) < 0.5 && drift(x / 7, y / 6, 14) > 0.8
  return deep >= 0 !== stone
}

/** The borders that reach into a rectangle. */
export function reaching(land, left, top, right, bottom, reach = (one) => one.wide) {
  const list = bordersOf(land)
  if (!list.length) return none
  return list.filter((one) => {
    const far = reach(one)
    const [a, b, c, d] = one.upright ? [left, right, top, bottom] : [top, bottom, left, right]
    return a < one.line + far && b > one.line - far && c < one.to && d > one.from
  })
}

/** The land that a place of `land` looks like: near a border that may be the one next to it. */
export function seeming(land, x, y) {
  const next = reaching(land, x, y, x + 1, y + 1).find((one) => {
    const own = one.first === land
    return placeOf(one, x, y)[0] < 0 === own && second(one, x, y) === own
  })
  return next ? across(next, land) : land
}
