import { emit } from '../../../lighting/lights.js'
import { ink } from '../../../art/brush.js'
import { brass, chain, iron } from '../../kit/parts/rides/art.js'
import { surfaceFrom } from '../../kit/parts/rides/path.js'

// Lamps that go on burning under water. One goes out as she comes near, and lights again behind her.
const near = 46

const kind = {
  start(it, w) {
    it.bright = 1
    it.roof = surfaceFrom(w, it.x, it.y - 40, 400, -1) ?? it.y - 160
  },
  step(it, w, dt) {
    const h = w.hero
    const shy = Math.hypot(h.x - it.x, h.y - 18 - (it.y - 8)) < near
    it.bright = Math.max(0, Math.min(1, it.bright + (shy ? -3 : 0.7) * dt))
  },
  light: (it) => (it.bright > 0.3 ? { x: it.x, y: it.y - 8, radius: 56 * it.bright } : null),
  // After the water, so that the blue does not put it out.
  over(it, b, w, t) {
    const sway = w.reduced ? 0 : Math.round(1.6 * Math.sin(t * 0.7 + it.x))
    const [x, y] = [Math.round(it.x) + sway, Math.round(it.y)]
    chain(b, it.x, it.roof - 2, y - 17)
    b.d(ink, x - 6, y - 18, 13, 19)
    b.d(brass.dark, x - 5, y - 17, 11, 3)
    b.d(brass.light, x - 5, y - 17, 11, 1)
    b.d(it.bright > 0.3 ? '#d8fbff' : '#17415c', x - 4, y - 13, 9, 10)
    b.d(it.bright > 0.3 ? '#ffffff' : '#1d4a66', x - 2, y - 11, 5, 6)
    b.d(ink, x, y - 13, 1, 10)
    b.d(iron.dark, x - 5, y - 2, 11, 2)
    emit(b.ctx, x, y - 8, 74, 0x7fe0e8, 0.85 * it.bright)
    if (!w.reduced && it.bright > 0.3) {
      const up = (t * 16 + it.x) % 60
      b.d('#94e6ec', x + Math.round(3 * Math.sin(up * 0.2)), y - 20 - Math.round(up), 2, 2)
    }
  },
}

/** Hangs on a chain from the roof, through the skin of the water. */
export const drowned = (options = {}) => ({ kind, w: 12, h: 18, free: true, ...options })
