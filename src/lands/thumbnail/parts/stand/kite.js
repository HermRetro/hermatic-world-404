import { ink } from '../../../../art/brush.js'
import { still } from '../../../kit/paint/decor.js'
import { block, corner } from '../../lattice.js'
import { lit } from '../../look/window.js'

// A kite on a peg. It has been up for so long that nobody winds it in any more, and it takes an interest in
// people: sit down by the peg, and it comes as low as its line allows.

const R = Math.round
const long = 150
const face = still(34, 44, ({ d }) => {
  for (let y = 0; y < 44; y++) {
    const half = y < 16 ? R((y / 16) * 16) : R(((43 - y) / 27) * 16)
    d(ink, 17 - half - 1, y, 2 * half + 2, 1)
    if (half < 1) continue
    d('#c57351', 17 - half, y, half, 1)
    d('#e9dfc4', 17, y, half, 1)
    if (y > 15) d('#8a4d45', 17 - half, y, Math.min(half, 3), 1)
  }
  d('#5a3d45', 16, 1, 2, 42)
  d('#5a3d45', 2, 15, 30, 2)
  for (const x of [9, 22]) {
    d('#fffdf2', x, 10, 5, 4)
    d(ink, x + 2, 11, 2, 3)
  }
  d(ink, 13, 22, 8, 2)
})
const dots = ['ab', 'ab', 'a ']
const tones = { a: '#c57351', b: '#e9dfc4' }

const kind = {
  layer: -5,
  start(it) {
    it.low = 0
    it.at = 0
  },
  step(it, w, dt) {
    const h = w.hero
    const by = w.quiet >= 1 && Math.abs(h.x - it.x) < 90 && Math.abs(h.y - it.y) < 40
    it.low += ((by ? 1 : 0) - it.low) * Math.min(1, dt * (w.reduced ? 60 : 0.7))
    if (!w.reduced) it.at = w.time
    if (by && !it.came) w.noise('flap', it.x - 90, it.y - 80, { volume: 0.5 })
    it.came = by
  },
  paint(it, b) {
    const [x0, y0] = [R(it.x), R(it.y)]
    // Low it hangs beside her, high it stands in the wind.
    const lean = 0.62 + 0.42 * it.low + 0.07 * Math.sin(it.at * 0.7) + 0.03 * Math.sin(it.at * 1.9)
    const x = x0 - Math.sin(lean) * long
    const y = y0 - 10 - Math.cos(lean) * long
    const [col, row] = [x - corner[0], y - corner[1]].map((n) => Math.floor(n / block))
    const sharp = lit(col, row, it.land)
    // The line sags, and in the dark it is too thin to be there.
    for (let n = 0; n <= 30; n++) {
      const u = n / 30
      const px = x0 + (x - x0) * u
      const py = y0 - 14 + (y - y0 + 14) * u + 12 * Math.sin(u * Math.PI)
      const [c, r] = [px - corner[0], py - corner[1]].map((k) => Math.floor(k / block))
      if (lit(c, r, it.land)) b.d('#e9dfc4', R(px), R(py), 2, 1)
    }
    const flutter = (n) => R(3 * Math.sin(it.at * 5 - n))
    if (sharp) {
      for (let n = 1; n < 6; n++) {
        const [u, v] = [R(x) + n * 3 + flutter(n), R(y) + 20 + n * 7]
        b.d(ink, u - 1, v - 1, 7, 5)
        b.d(n % 2 ? '#2f7f97' : '#ffcc87', u, v, 5, 3)
      }
      face(b.ctx, x, y + 24)
    } else {
      const [u, v] = [x, y].map((n) => R(n / 8) * 8)
      for (const [r, line] of dots.entries())
        for (let c = 0; c < 2; c++)
          if (tones[line[c]]) b.d(tones[line[c]], u - 16 + c * 16, v - 24 + r * 16, 16, 16)
      b.d('#2f7f97', u + 8, v + 32, 8, 8)
      b.d('#ffcc87', u + 16, v + 48, 8, 8)
    }
    b.d(ink, x0 - 3, y0 - 16, 6, 16)
    b.d('#b0805a', x0 - 2, y0 - 15, 4, 15)
    b.d('#e9dfc4', x0 - 3, y0 - 14, 6, 3)
  },
}
/** It stands on its peg and flies to the left of it. */
export const kite = { kind, w: 340, h: 210 }
