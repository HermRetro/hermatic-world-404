import { ink } from '../../../art/brush.js'
import { at } from '../../kit/place.js'

// The needles are as high as she is and as soft as they look. Whoever falls into them comes out with a cone on her
// head, and under all of it something ticks that has been lost for a while.
const R = Math.round
const needles = ['#e17c50', '#c57351', '#ffbe74', '#8d4c47']
const soft = 330
const wears = 7

const kind = {
  layer: 6,
  start: (it) => void Object.assign(it, { fell: 0, dived: -99, ticks: 0, next: 0 }),
  step(it, w) {
    const h = w.hero
    const inside = Math.abs(h.x - it.x) < it.w / 2 && h.y > it.y - 90
    if (inside && h.ground && it.fell > soft) {
      it.dived = w.time
      it.ticks = 6
      it.next = w.time + 0.7
      w.noise('rustle', h.x, h.y, { volume: 1.2 })
      w.puff({ x: h.x, y: h.y - 8, vy: -90, spread: 110, wide: 26, count: 26, life: 1.1, gravity: 260, size: 2, colors: needles }) // prettier-ignore
    }
    it.fell = h.ground ? 0 : h.vy
    if (it.ticks && w.time > it.next) {
      it.next = w.time + 0.5
      w.noise(it.ticks-- % 2 ? 'tock' : 'tick', it.x, it.y, { volume: 0.7 })
    }
    // It falls off once she is in a hurry again, or has had it long enough.
    if (w.time - it.dived > 1.5 && w.time - it.dived < wears && Math.abs(h.vx) > 185) it.dived = w.time - wears
  },
  paint(it, b, w) {
    const age = w.time - it.dived
    const h = w.hero
    if (age > wears || h.old || w.carried) return
    const [x, y] = [R(h.x), R(h.y) - (h.low ? 23 : 37)]
    b.disk(ink, x, y - 3, 5, 6)
    for (let v = 0; v < 9; v += 3) (b.d('#8d4c47', x - 3, y - 7 + v, 7, 2), b.d('#d48a59', x - 3 + (v % 2), y - 7 + v, 4, 1))
    b.d(ink, x, y - 11, 1, 3)
  },
} // prettier-ignore
export const dive = at(29, 73, { kind, id: 'dive', free: true, w: 26 * 16, h: 80 })
