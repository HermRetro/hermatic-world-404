// It is one sheet: what is stuck to its front has pressed itself through to the back. Behind the old paper one
// finds its edge and the four corners that hold it. Only as dents, and only where the back is whole.
import { size } from '../../kit/tiles.js'
import { across, down, fold, picture } from './places.js'
import { gap } from './torn.js'

const dent = '#272d54'
const light = '#33396a'
const col0 = -85
const row0 = -120
const [left, right] = [2 * fold - across(picture.right), 2 * fold - across(picture.left)]
const [top, bottom] = [down(picture.top), down(picture.bottom)]

/** @type {[number, number, number, number][]} straight lines, from here to there. */
const lines = [
  [left, top, right, top],
  [left, bottom, right, bottom],
  [left, top, left, bottom],
  [right, top, right, bottom],
]
// The corners lie over the edges, as on every photograph in an album.
for (const [x, way] of [
  [left, 1],
  [right, -1],
])
  for (const [y, turn] of [
    [top, 1],
    [bottom, -1],
  ])
    lines.push([x + way * 19, y, x, y + turn * 19])

// All dots of all lines once, by the square they lie in.
const dots = new Map()
for (const [x, y, X, Y] of lines) {
  const long = Math.max(Math.abs(X - x), Math.abs(Y - y))
  for (let n = 0; n <= long; n++) {
    if (n % 13 > 8) continue
    const at = [Math.round(x + ((X - x) * n) / long), Math.round(y + ((Y - y) * n) / long)]
    if (gap(at[0], at[1]) < 26) continue
    const key = Math.floor((at[0] - across(0)) / size) + ',' + Math.floor((at[1] - down(0)) / size)
    if (!dots.has(key)) dots.set(key, [])
    dots.get(key).push(at)
  }
}

/** Paints the dents of this square. */
export function traces(b, spot, kinds, scene) {
  if (scene.page === 'then') return
  for (const [x, y] of dots.get(spot.col - col0 + ',' + (spot.row - row0)) ?? []) {
    b.d(dent, x, y, 1, 1)
    b.d(light, x, y + 1, 1, 1)
  }
}
