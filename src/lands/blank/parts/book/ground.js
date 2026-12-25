// The Picture as ground. Every square that stands in it holds from above, in front and, the other way round,
// behind. Where one touches the next by a corner the ink has run into the corner, and she walks up or down
// there without a hop.
//
// She herself stands on one floor, the tread: the square under her and the next to each side. Everything else
// stands on the rows. So one step always leads to the next, and never over the end of one floor onto another.
import { size } from '../../../kit/tiles.js'
import { across, corner, down, fold, opposite, picture } from '../../look/places.js'
import { tall, wide } from './leaves.js'

/** A valley between two higher squares is only so deep, or nobody could walk out of it. */
const deepest = 11

/** What stands in the Picture now: a list of 0 and 1 as the leaf has it. */
export const standing = (land, u, v) =>
  u >= 0 && u < wide && v >= 0 && v < tall && land.state.shown[v * wide + u] === 1

/** Whether a square has a free upper side. */
export const open = (land, u, v) => standing(land, u, v) && !standing(land, u, v - 1)

/**
 * So far above the line of its row the way over a square runs, `at` pixels from its left end. Whoever comes
 * from below stays below: `from` is the side of the leaf where it must not lead up.
 */
export function lift(land, u, v, at, from = 0) {
  const left = from !== -1 && open(land, u - 1, v - 1)
  const right = from !== 1 && open(land, u + 1, v - 1)
  if (left && right) return Math.max(size - deepest, size - 1.4 * Math.min(at + 1, size - at))
  return left ? size - at - 1 : right ? at + 1 : 0
}

/** The square of the leaf in a pixel column of the world, and how far into it. Behind it is turned round. */
export function under(x) {
  const inFront = x >= fold
  const col = Math.floor((x - corner[0]) / size)
  const at = x - across(col)
  return inFront ? { u: col - picture.left, at } : { u: opposite(col) - picture.left, at: size - 1 - at }
}

const heightOf = (land, { u, v, from = 0 }, at) =>
  down(picture.top + v) - Math.round(lift(land, u, v, at, from))

const row = {
  floorAt: { kind: 'boards', firm: true, others: true },
  floor({ land, row: v }, x) {
    const { u, at } = under(Math.floor(x))
    return open(land, u, v) ? heightOf(land, { u, v, from: 0 }, at) : null
  },
}

/** A square whose way still catches her out of the air when it is so little above her feet. */
const reach = 3

/** The squares with a free upper side in one column of the leaf, from above. */
const column = (land, u) =>
  Array.from({ length: tall }, (_, v) => ({ u, v, from: 0 })).filter(({ v }) => open(land, u, v))

const tread = {
  always: true,
  floorAt: { kind: 'boards', firm: true, hers: true },
  start(it) {
    Object.assign(it, { on: null, next: {}, rows: rowsOf(it.land) })
    it.land.state.tread = it
  },
  floor(it, x, w) {
    const h = w.hero
    const { u, at } = under(Math.floor(x))
    if (!h || u < 0 || u >= wide) return null
    if (it.on && h.ground === it) {
      const one = it.on.u === u ? it.on : it.next[u]
      return one ? heightOf(it.land, one, at) : null
    }
    // Out of the air she comes down on the first one below her feet.
    const heights = column(it.land, u).map((one) => heightOf(it.land, one, at))
    return heights.find((y) => y >= h.y - reach) ?? null
  },
  // Puts out for this step what holds everybody else.
  step(it, w) {
    if (it.land.state.shown.includes(1)) w.floors.push(...it.rows)
  },
  push(it, w, h) {
    if (h.ground !== it) return void (it.on = null)
    const { land } = it
    const { u, at } = under(Math.round(h.x))
    const near = (one) => one?.u === u && Math.abs(heightOf(land, one, at) - h.y) <= reach
    it.on =
      [it.on, it.next[u]].find((one) => one && open(land, one.u, one.v) && near(one)) ??
      column(land, u).find(near) ??
      null
    it.next = {}
    for (const way of it.on ? [-1, 1] : []) {
      const y = heightOf(land, it.on, way > 0 ? size - 1 : 0)
      // The square whose way begins where this one ends, or one that she comes to from below its higher end.
      const there = column(land, u + way).flatMap((one) => [one, { ...one, from: -way }])
      it.next[u + way] = there.find(
        (one) => Math.abs(heightOf(land, one, way > 0 ? 0 : size - 1) - y) <= reach,
      )
    }
    // What she was told about this column a moment ago may be another now.
    w.columns?.clear()
  },
}

const [left, right] = [across(opposite(picture.right - 1)), across(picture.right)]
/** One floor for every row of the leaf, on both sides of the sheet. */
const rowsOf = (land) =>
  Array.from({ length: tall }, (_, v) => {
    const y = down(picture.top + v + 1)
    const it = { kind: row, row: v, x: (left + right) / 2, y, w: right - left, h: size }
    return Object.defineProperty(it, 'land', { value: land })
  })

/** The one that holds her. */
export const treads = {
  kind: tread,
  id: 'tread',
  free: true,
  x: (left + right) / 2,
  y: down(picture.bottom),
  w: right - left,
  h: tall * size,
}
