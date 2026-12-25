import { ink } from '../../../art/brush.js'

const kind = {
  layer: 1,
  start(it, w) {
    it.back = w.on(it.land, it.sets) ? 1 : 0
  },
  touch(it, w) {
    if (w.on(it.land, it.sets)) return
    w.set(it.land, it.sets, true, true)
    w.call('knock', it.x, it.y, it, 160)
    w.save()
  },
  step(it, w, dt) {
    if (w.on(it.land, it.sets)) it.back = Math.min(1, it.back + dt * 5)
  },
  paint(it, b) {
    const { x, y } = it
    const away = Math.round(it.back * 14)
    for (const u of [-14, 10]) {
      b.d(ink, x + u - 1, y - 9, 6, 9)
      b.d('#9f514b', x + u, y - 8, 4, 7)
      b.d('#ed965b', x + u, y - 8, 4, 1)
    }
    b.d(ink, x - 17 + away, y - 7, 34, 6)
    b.d('#a65d4a', x - 16 + away, y - 6, 32, 4)
    b.d('#ffcc87', x - 16 + away, y - 6, 32, 1)
  },
}

/**
 * A bar right under a flap. Whoever comes up from below pushes it away with their head, for good; from above
 * nobody gets at it. `sets` is the signal the flap waits for.
 */
export const bolt = ({ sets, ...more }) => ({ kind, sets, w: 20, h: 8, free: true, ...more })
