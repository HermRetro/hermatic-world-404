import { ink } from '../../../art/brush.js'
import { plot } from '../../kit/parts/loads/pictures.js'
import { windAt } from '../../kit/parts/currents/winds.js'
import { bootTones, upright } from './boot.js'

// A line over the Great Nest, between two twigs of its rim. The umbrella hangs there by two pegs like a shirt. Once
// it is hers, somebody has found something else to dry.
const R = Math.round
const high = 52
const half = 34

function twig(b, x, y, side) {
  for (let v = 0; v < high + 4; v++) {
    const u = R(x - side * 5 * Math.sin((v / high) * 2.4))
    const wide = v < 16 ? 4 : v < 36 ? 3 : 2
    b.d(ink, u - 1, y - v, wide + 2, 1)
    b.d('#9f514b', u, y - v, wide, 1)
    b.d('#d48a59', u, y - v, 1, 1)
  }
  for (const [u, v] of [[side * 5, 30], [side * 7, 44]]) {
    b.line(ink, x, y - v, x + u, y - v - 6, 2)
    b.d('#6fa05c', x + u - 2, y - v - 9, 5, 3)
    b.d('#b9c46a', x + u - 1, y - v - 9, 2, 1)
  }
} // prettier-ignore

const kind = {
  layer: -1,
  start(it, w) {
    it.dried = w.found.has('gear:umbrella')
    it.sway = 0
  },
  step(it, w) {
    // Not before she has turned her back on it.
    if (!it.dried && w.found.has('gear:umbrella') && Math.abs(w.hero.x - it.x) > 330) it.dried = true
    const air = windAt(w, it.x, it.y - high) / 200
    it.sway = w.reduced ? air * 2 : air * (2 + 1.4 * Math.sin(w.time * 3.1))
  },
  paint(it, b, w) {
    const [x, y] = [R(it.x), R(it.y)]
    const line = (u) => R(y - high + 5 * (1 - (u / half) ** 2))
    for (const side of [-1, 1]) twig(b, x + side * half, y, side)
    for (let u = -half; u < half; u++) b.d(u % 5 ? '#fff3bb' : '#c5b6b1', x + u, line(u), 1, 1)
    const wet = it.dried || !w.found.has('gear:umbrella')
    for (const u of [-7, 5]) {
      b.d(ink, x + u - 1, line(u) - 3, 4, 8)
      b.d('#d48a59', x + u, line(u) - 2, 2, 6)
      b.d('#ffcc87', x + u, line(u) - 2, 1, 2)
    }
    if (!it.dried || !wet) return
    const u = R(it.sway)
    b.d('#c5b6b1', x + 1 + (u >> 1), line(0), 1, 9)
    plot(b, upright, bootTones, x - 5 + u, line(0) + 8)
  },
}
/** What the gift of the umbrella is held by: nothing but this line. `up` is where its stick ends. */
export const onLine = { h: 60, up: high - 27, paint() {} }
export const pegs = (more = {}) => ({ kind, w: half * 2, h: high, free: false, ...more })
