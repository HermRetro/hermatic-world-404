import { ink } from '../../../art/brush.js'
import { sling } from '../../kit/paint/fittings.js'
import { size } from '../../kit/tiles.js'

const short = 12

const kind = {
  always: true,
  layer: -1,
  start(it, w) {
    it.down = w.meets(it)
    it.end = it.down ? it.homeY : it.homeY - it.h + short
  },
  rope: (it) => (it.down ? [it.x, it.homeY - it.h - (it.over ?? 0), Math.round(it.end)] : null),
  step(it, w, dt) {
    if (!it.down) {
      if (!w.meets(it)) return
      it.down = true
      w.noise('rope', it.x, it.end)
    }
    it.end = Math.min(it.homeY, it.end + 260 * dt)
  },
  paint(it, b) {
    const top = it.homeY - it.h
    const end = Math.round(it.end)
    for (let y = top; y < end; y += size) sling(b, it.x, y, Math.min(end, y + size), '#a9a0bd')
    if (it.down) {
      b.d(ink, it.x - 3, end - 5, 7, 6)
      b.d('#a9a0bd', it.x - 2, end - 4, 5, 4)
      return
    }
    // Rolled up on its hook it hardly shows.
    b.disk(ink, it.x, end, 6)
    b.disk('#6f6680', it.x, end, 5)
    b.disk(ink, it.x, end, 2)
  },
}

/**
 * A rope that hangs rolled up under its hook until its signals are on; then it falls, and stays. Its square is
 * where it ends, `long` squares below the hook. `over` lets her climb on so many pixels past the hook, where that
 * is tied to the edge of the floor she wants to get onto.
 * @param {{ long: number, when: any, over?: number, id?: string, dx?: number }} options
 */
export const letdown = ({ long, ...more }) => ({ kind, w: 6, h: long * size, free: true, ...more })
