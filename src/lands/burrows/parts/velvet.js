import { ink } from '../../../art/brush.js'

const R = Math.round
// So long it lies there before somebody puts it back.
const lies = 4

const kind = {
  layer: 1,
  start(it) {
    it.fell = null
    it.back = -9
  },
  step(it, w) {
    const { x, y, ride } = w.hero
    const at = Math.abs(x - it.x) < 7 && Math.abs(y - it.y) < 12 && !ride
    if (it.fell === null) {
      if (!at) return
      it.fell = w.time
      w.noise('cloth', it.x, it.y)
      return
    }
    if (w.time - it.fell < lies || Math.abs(x - it.x) < 40) return
    it.fell = null
    it.back = w.time
    w.noise('clank', it.x, it.y - 18, { soft: true })
    w.noise('sigh', it.x, it.y - 20, { soft: true })
  },
  paint(it, b, w) {
    const [x, y] = [R(it.x), R(it.y)]
    for (const u of [-16, 16]) {
      b.d(ink, x + u - 2, y - 24, 5, 24)
      b.d('#ffcf6d', x + u - 1, y - 23, 3, 22)
      b.d('#fff3bb', x + u - 1, y - 23, 1, 22)
      b.disk(ink, x + u, y - 25, 3, 3)
      b.disk('#ffcf6d', x + u, y - 25, 2, 2)
      b.d(ink, x + u - 5, y - 3, 11, 3)
    }
    const down =
      it.fell === null ? Math.max(0, 1 - (w.time - it.back) * 3) : Math.min(1, (w.time - it.fell) * 4)
    for (let u = -14; u <= 14; u++) {
      const sag = 7 * (1 - (u / 15) ** 2)
      // One end stays on its hook, as it always does.
      const v = R(-20 + sag + (18 - sag) * down * Math.min(1, (u + 15) / 12))
      b.d(ink, x + u, y + v - 1, 1, 5)
      b.d(u % 4 ? '#7a3458' : '#a04a68', x + u, y + v, 1, 3)
    }
  },
}

/** A rope of plum velvet across the way. It falls when she walks through and is put back, with a sigh. */
export const velvet = (more = {}) => ({ kind, w: 36, h: 28, ...more })
