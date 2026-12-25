import { ink } from '../../../art/brush.js'
import { rope } from '../../kit/parts/movers/machinery.js'

// The rope Mott lets down from the room above him once the hour goes again. It hangs on a hook at the top of the
// shaft, one jump below the sill.
const R = Math.round

const kind = {
  layer: 0,
  start(it, w) {
    it.hook = it.y - it.h
    it.down = w.on(it.land, it.when) ? 1 : 0
  },
  step(it, w, dt) {
    if (!w.on(it.land, it.when)) return
    if (!it.down) w.noise('rope', it.x, it.hook)
    it.down = Math.min(1, it.down + dt / 1.2)
  },
  rope: (it) => (it.down === 1 ? [it.x, it.hook, it.y] : null),
  paint(it, b) {
    const [x, top] = [R(it.x), R(it.hook)]
    b.d(ink, x - 9, top - 2, 14, 6)
    b.d('#85494a', x - 9, top - 1, 13, 4)
    b.d('#d98a52', x - 9, top - 1, 13, 1)
    if (!it.down) {
      // Rolled up on its hook.
      b.disk(ink, x, top + 9, 7, 8)
      b.disk('#d48a59', x, top + 9, 6, 7)
      b.disk('#452b3e', x, top + 9, 3, 4)
      return
    }
    rope(b, x, top, top + R((it.y - top) * it.down))
    if (it.down === 1) {
      b.d(ink, x - 3, it.y - 6, 6, 7)
      b.d('#d48a59', x - 2, it.y - 5, 4, 5)
    }
  },
}

/** Its foot is where the rope ends, `h` how far above that the hook is. */
export const lifeline = (more) => ({ kind, w: 12, free: true, ...more })
