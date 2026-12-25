import { ink } from '../../../art/brush.js'
import { load } from '../../kit/parts/loads/load.js'

/** A quill with a bow in it, white above and grey below. */
const draw = ({ d }, w, h) => {
  for (let u = 0; u < w; u++) {
    const bow = Math.round(3 * Math.sin((u / w) * Math.PI))
    const wide = u < 3 ? 0 : u > w - 3 ? 1 : 2
    d(ink, u, h - 3 - bow - wide, 1, 2 + 2 * wide)
    d(u % 4 ? '#eef6e6' : '#c9d7e8', u, h - 2 - bow - wide, 1, Math.max(1, 2 * wide))
    if (u > 1) d('#8993ae', u, h - 2 - bow, 1, 1)
  }
}

/**
 * A feather out of a pillow. It weighs next to nothing: it sinks from side to side and takes its time, and a grey
 * root takes it. Lifting it wakes the ward for a moment.
 */
export const feather = (more = {}) =>
  load({
    name: 'feather',
    w: 14,
    h: 7,
    weight: 0.1,
    floats: true,
    paint: draw,
    step(it, w) {
      if (w.carried === it) {
        if (!it.held && Math.hypot(it.x - it.homeX, it.y - it.homeY) < 60) {
          it.land.state.ward = w.time
          w.noise('cloth', it.x, it.y, { pitch: 1.6, soft: true })
        }
        it.held = true
        return
      }
      it.held = false
      if (it.vy <= 30) return
      it.vy = 30
      if (!w.reduced) it.slipX = 3 * Math.sin(w.time * 4)
    },
    ...more,
  })
