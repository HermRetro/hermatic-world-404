import { spotOf } from '../../kit/parts/pieces/index.js'

// The whole fall in numbers. T is the tower's own time in seconds: at 0 it stands, at 40 everything lies.
// Columns and rows are those of the land and mean the upper left corner of a piece.

/** What broke when: the mountain square came through the ceiling and through every floor below it. */
export const broken = {
  roof: 3,
  rafter: 8.3,
  belfry: 6.6,
  supperRoof: 7.26,
  supper: 10.2,
  workshop: 10.5,
  stumpRoof: 13.8,
  stumpFloor: 17.08,
  breach: 17.1,
  ground: 20.36,
}
export const end = 40
/** Nobody has sat on the sixth chair yet, so the beginning is the beginning. */
export const beginning = 0
/** And this is where it lies for whoever sat on that chair. */
export const before = -8
/** From when to when the lightning stands between the roof of the cave and the rod of the belfry. */
export const spark = { from: 27.2, until: 28 }
export const firstVisit = 22.1

/** A value on straight lines between `[time, value]`, level before the first and after the last. */
export function between(keys, t) {
  if (t <= keys[0][0]) return keys[0][1]
  for (let n = 1; n < keys.length; n++) {
    const [b, to] = keys[n]
    if (t > b) continue
    const [a, from] = keys[n - 1]
    return from + ((to - from) * (t - a)) / (b - a)
  }
  return keys.at(-1)[1]
}

/** The way of a piece from its columns and rows by time, for `path`, and `span`, when it moves at all. */
export const falls = (cols, rows) => ({
  driven: true,
  path: (it, w, t) => spotOf(it, between(cols, t), between(rows, t)),
  span: spanOf(cols, rows),
})
const spanOf = (...lists) => [
  Math.min(...lists.map((keys) => keys[0][0])),
  Math.max(...lists.map((keys) => keys.at(-1)[0])),
]
