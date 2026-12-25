import { cool } from '@hermretro/hermatic-engine/rendering/batch'
import { emit } from '../../../lighting/lights.js'
import { smooth } from '../../kit/behind/marks.js'
import { toward } from '../../kit/numbers.js'

// The eyes of the stone head, once they are open. The lower one lies in its hollow and is as high as a door; of
// the upper one there is only a slit in the brow. Both look where she is. When she sits down the one closes and
// then the other, which nobody would call a wink.
const R = Math.round
const kind = {
  layer: -3,
  start(it) {
    it.lookX = it.lookY = 0
    it.shut = 0
    it.sat = 0
  },
  step(it, w, dt) {
    const h = w.hero
    const [dx, dy] = [h.x - it.x, h.y - 20 - it.y + it.h / 2]
    const far = Math.max(60, Math.hypot(dx, dy))
    it.lookX = toward(it.lookX, dx / far, dt * 2.5)
    it.lookY = toward(it.lookY, dy / far, dt * 2.5)
    it.sat = h.sit > 0.6 ? it.sat + dt : 0
    const closes = it.sat > it.late && it.sat < it.late + 0.9
    const blinks = (w.time + it.late) % 11 < 0.25
    it.shut = toward(it.shut, closes || blinks ? 1 : 0, dt * 5)
  },
  paint(it, { d, disk, ctx }, w) {
    if (!w.meets(it)) return
    const [half, high] = [it.w / 2, it.h / 2]
    const [x, y] = [R(it.x), R(it.y - high)]
    const open = Math.max(1, R((high - 2) * (w.reduced ? 1 : 1 - smooth(it.shut))))
    d('#1c1936', x - R(half * 0.5), y - open - 1, R(half), 2 * open + 3)
    for (let v = -open; v <= open; v++) {
      const u = R(half * Math.sqrt(Math.max(0, 1 - (v / (high + 1)) ** 2)))
      d('#1c1936', x - u - 1, y + v, 2 * u + 2)
      d(v < -open + 3 ? '#857a9f' : '#cfc5d2', x - u, y + v, 2 * u)
      d('#fbeadb', x - R(u * 0.8), y + v, R(u * 1.1))
    }
    if (open < 4) return
    const r = Math.min(open - 1, R(high * 0.62))
    const px = x + R(it.lookX * (half - r - 1))
    const py = y + R(it.lookY * Math.max(0, open - r))
    disk('#5d5680', px, py, r)
    disk('#8a7fb8', px, py, r - 2)
    disk('#15122a', px, py, R(r * 0.62))
    d('#fff3bb', px - R(r * 0.4), py - R(r * 0.5), Math.max(2, r >> 2), Math.max(2, r >> 2))
    emit(ctx, px, py, 26 + half, cool, 0.35)
  },
}

/** `late` is how many seconds after she has sat down it closes. */
export const eye = (w, h, options) => ({ kind, w, h, free: true, late: 0, ...options })
