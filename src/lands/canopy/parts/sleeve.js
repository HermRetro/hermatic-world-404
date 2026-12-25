import { ink } from '../../../art/brush.js'
import { windAt } from '../../kit/parts/currents/winds.js'

// A sleeve of striped cloth on a ring, as weather people have them. It says what blows just there, and nothing else.
const R = Math.round
const long = 38
const full = 170

const kind = {
  layer: 1,
  start(it) {
    it.lift = 0
  },
  step(it, w, dt) {
    const air = Math.max(-1.1, Math.min(1.1, windAt(w, it.x + 10, it.y + 6) / full))
    it.lift += (air - it.lift) * Math.min(1, dt * 2.2)
  },
  paint(it, b, w) {
    const { x, y, lift } = it
    const flat = Math.min(1, Math.abs(lift))
    const t = w.reduced ? 0 : w.time
    // An arm from the pole, and the ring.
    b.d(ink, x - 9, y - 1, 11, 3)
    b.d('#d48a59', x - 9, y, 10, 1)
    let [u, v] = [x + 1, y]
    for (let i = 0; i < long; i++) {
      const out = Math.sign(lift) * flat
      u += out * 0.98
      v += Math.sqrt(Math.max(0, 1 - out * out)) + 0.5 * flat * Math.sin(i * 0.3 - t * 8)
      const half = 6 - i * 0.09
      const tone = Math.floor(i / 7) % 2 ? ['#fff3bb', '#e6d3bd'] : ['#e0483f', '#a4343c']
      // Across the way it hangs: upright while it flies, level while it droops.
      const upright = flat > 0.6
      if (upright) {
        b.d(ink, R(u), R(v - half) - 1, 1, R(half * 2) + 2)
        b.d(tone[0], R(u), R(v - half), 1, R(half))
        b.d(tone[1], R(u), R(v), 1, R(half))
      } else {
        b.d(ink, R(u - half * 0.7) - 1, R(v), R(half * 1.4) + 2, 1)
        b.d(tone[0], R(u - half * 0.7), R(v), R(half * 0.7), 1)
        b.d(tone[1], R(u), R(v), R(half * 0.7), 1)
      }
    }
    b.d(ink, x, y - 6, 3, 13)
    b.d('#ffcf6d', x + 1, y - 5, 1, 11)
  },
}

/** Its ring hangs at the middle of its square, to the right of whatever holds it. */
export const sleeve = (more = {}) => ({ kind, free: true, w: 40, h: 14, ...more })
