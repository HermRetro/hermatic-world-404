import { size, leftOf, topOf } from '../../kit/tiles.js'
import { speck } from '../../kit/paint/raster.js'

// One of the nine stones: three squares wide and one high, with its lower edges knocked off, so that it fits
// into a dent as a stopper into a bottle.
const R = Math.round
const wide = 3 * size
// From where to where each step of its underside goes, in pixels from its upper edge, and how far in.
const steps = [
  [0, 2, 1],
  [2, 6, 6],
  [6, 11, 11],
  [11, 16, 16],
]
const [ink, dark, face, light, rim] = ['#2a2440', '#7e6258', '#b8926f', '#e6c28a', '#fff3bb']

const kind = {
  always: true,
  layer: -4,
  steps: 'stone',
  start(it) {
    ;[it.x, it.y] = it.path(it, null, 0)
  },
  box: (it) =>
    steps.map(([from, to, inset]) => ({
      left: R(it.x) - wide / 2 + inset,
      right: R(it.x) + wide / 2 - inset,
      top: R(it.y) - size + from,
      bottom: R(it.y) - size + to,
    })),
  paint(it, b) {
    const [left, top] = [R(it.x) - wide / 2, R(it.y) - size]
    for (let v = 0; v < size; v++) {
      const inset = Math.max(0, v - 1)
      b.d(v === size - 1 ? ink : v > 10 ? dark : face, left + inset, top + v, wide - 2 * inset, 1)
      b.d(ink, left + inset, top + v, 1, 1)
      b.d(ink, left + wide - 1 - inset, top + v, 1, 1)
    }
    b.d(rim, left, top, wide, 1)
    b.d(light, left + 1, top + 1, wide - 2, 2)
    // Every one is worn in its own way.
    for (let n = 0; n < 5; n++) {
      const u = 8 + speck(it.n, n, 5) * 30
      b.d(n % 2 ? dark : light, left + u, top + 4 + speck(it.n, n, 6) * 5, 2 + speck(it.n, n, 7) * 5, 1)
    }
  },
}

let count = 0
/** `at(t)` is the column and row of its upper left corner in the land at a time. */
export const stone = ({ at, ...more }) => ({
  ...more,
  n: count++,
  kind,
  driven: true,
  blocked: 'stop',
  x: 0,
  y: 0,
  w: wide,
  h: size,
  path(it, w, t) {
    const [col, row] = at(t)
    return [leftOf(it.land.col0) + col * size + wide / 2, topOf(it.land.row0) + (row + 1) * size]
  },
})
