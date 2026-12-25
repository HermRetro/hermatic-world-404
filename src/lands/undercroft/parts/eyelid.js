import { ink } from '../../../art/brush.js'
import { size } from '../../kit/tiles.js'

const R = Math.round
const tones = ['#fbeadb', '#a9a0bd', '#857a9f', '#6c628a', '#544b72']

const kind = {
  always: true,
  layer: 1,
  start(it, w) {
    it.open = w.meets(it) ? 1 : 0
  },
  box: (it) =>
    it.open < 1
      ? { left: it.x - 8, top: it.y - it.h, right: it.x + 8, bottom: it.y - it.open * (it.h - 6) }
      : null,
  step(it, w, dt) {
    if (it.open === 1 || !w.meets(it)) return
    if (!it.open) w.call('creak', it.x, it.y, it, 200)
    it.open = Math.min(1, it.open + dt / 1.6)
  },
  paint(it, b) {
    const top = it.y - it.h
    const long = R(it.h - it.open * (it.h - 7))
    // It bulges, and its lashes are a row of notches along the lower edge.
    for (let v = 0; v < long; v++) {
      const k = v / it.h
      const out = R(10 + 7 * Math.sin(Math.PI * Math.min(1, k + 0.1)))
      b.d(ink, it.x + 8 - out - 1, top + v, out + 1, 1)
      b.d(tones[v < 3 ? 1 : k < 0.5 ? 2 : k < 0.8 ? 3 : 4], it.x + 8 - out, top + v, out, 1)
      b.d(tones[v < 2 ? 0 : 1], it.x + 8 - out, top + v, 2, 1)
      if (v % 9 === 5) b.d(tones[4], it.x + 11 - out, top + v, out - 5, 1)
    }
    for (let u = -12; u < 8; u += 4) b.d(ink, it.x + u, top + long - 1, 2, 4)
  },
}

/** The lower lid of the stone head, shut until its signals are on. Its square is the floor before the eye. */
export const eyelid = (options) => ({ kind, w: 16, h: 3 * size, ...options })
