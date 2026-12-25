import { ink } from '../../../art/brush.js'
import { emit } from '../../../lighting/lights.js'

// A lit window beside the copper pipe, high up where nobody can live. Whoever goes by in the pipe makes the curtain
// open; a cat looks out, and the curtain is drawn again. On another day there is a second saucer on the sill.
const R = Math.round
const lasts = 3.4

const kind = {
  layer: -3,
  start(it, w) {
    it.at = -99
    it.saucers = w.on(it.land, 'cat-window') ? 2 : 1
  },
  step(it, w) {
    const h = w.hero
    if (w.time - it.at < lasts) return
    const passing = h.ride && Math.abs(h.y - 17 - it.y) < 46 && Math.abs(h.x - it.x) < 90
    if (!passing) return
    it.at = w.time
    w.set(it.land, 'cat-window', true, true)
    w.noise('cat', it.x, it.y - 10)
  },
  paint(it, b, w, t) {
    const [x, y] = [R(it.x), R(it.y)]
    const { d, disk } = b
    const age = w.time - it.at
    const open = age < lasts ? Math.min(1, age * 4, (lasts - age) * 4) : 0
    d(ink, x - 15, y - 31, 30, 31)
    d('#a85c50', x - 14, y - 30, 28, 29)
    d('#ed965b', x - 14, y - 30, 28, 1)
    d('#ffcc87', x - 11, y - 27, 22, 23)
    d('#fff3bb', x - 11, y - 27, 22, 6)
    if (open > 0.3) {
      // Two ears, two eyes, no opinion.
      disk(ink, x, y - 9, 8, 7)
      for (const s of [-1, 1]) {
        d(ink, x + s * 5 - 2, y - 19, 4, 5)
        if (age % 1.9 > 0.2) d('#a9e6d2', x + s * 3 - 1, y - 11, 2, 2)
      }
      d('#c57351', x, y - 8, 1, 1)
      disk(ink, x, y - 4, 7, 3)
    }
    const half = R(11 * (1 - open * 0.75))
    const sway = w.reduced ? 0 : R(Math.sin(t * 1.3) * 0.6)
    for (const s of [-1, 1]) {
      const left = s < 0 ? x - 11 : x + 11 - half
      d('#c4545c', left, y - 27, half, 23)
      for (let u = 1; u < half; u += 3) d('#8a3a4c', left + u + (sway > 0 ? 1 : 0), y - 26, 1, 22)
    }
    d(ink, x - 17, y - 5, 34, 5)
    d('#c98a5e', x - 16, y - 4, 32, 3)
    for (let n = 0; n < it.saucers; n++) {
      d(ink, x - 13 + n * 17, y - 8, 10, 4)
      d('#cfeadb', x - 12 + n * 17, y - 7, 8, 1)
      d('#8fbdb4', x - 11 + n * 17, y - 6, 6, 1)
    }
    emit(b.ctx, x, y - 14, 58, '#ffcc87', 0.6)
  },
}
export const catWindow = (more = {}) => ({ kind, id: 'lit-window', w: 34, h: 32, free: true, ...more })
