import { ink } from '../../../art/brush.js'
import { topOf } from '../../kit/tiles.js'

// Over the Eye, when Ren's room is dry and somebody sits by it: nine drops fall out of the pool into the air, one
// after the other, and are gone.
const [each, drops, rest] = [0.7, 9, 14]

const kind = {
  layer: 6,
  start: (it) => (it.since = null),
  step(it, w) {
    const h = w.hero
    const by = Math.abs(h.x - it.x) < 130 && Math.abs(h.y - it.y) < 40 && h.sit > 1.2
    if (it.since === null && by && it.land.kept.w === 0) it.since = w.time
    if (it.since === null) return
    const n = (w.time - it.since) / each
    if (n > drops + rest / each) it.since = by ? w.time : null
    else if (n < drops && n % 1 < 0.02 && Math.floor(n) !== it.last) {
      it.last = Math.floor(n)
      w.noise('plip', it.x, it.y, { pitch: 1 + it.last * 0.08 })
    }
  },
  paint(it, b, w) {
    if (it.since === null) return
    const top = topOf(it.land.row0 + 66)
    for (let n = 0; n < drops; n++) {
      const age = w.time - it.since - n * each
      if (age < 0) continue
      const u = w.reduced ? (n + 1) / 10 : (age * age * 70) / (it.y - top)
      if (u >= 1) continue
      const [x, y] = [Math.round(it.x - 32 + ((n * 29) % 64)), Math.round(it.y - u * (it.y - top))]
      b.d(ink, x - 1, y, 4, 6)
      b.d('#a5f3ee', x, y + 1, 2, 4)
      b.d('#d8f4ff', x, y, 2, 2)
    }
  },
}
export const upwards = (more = {}) => ({ kind, id: 'upwards', w: 90, h: 8, free: true, ...more })
