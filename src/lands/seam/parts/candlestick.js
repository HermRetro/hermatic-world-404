import { emit } from '../../../lighting/lights.js'
import { size } from '../../kit/tiles.js'
import { ink } from '../look/tones.js'
import { crossing } from './crossing.js'
import { drawFish } from './shoal.js'
import { along, middleOf, swim, wayTo } from './swim.js'

// A candlestick that is never out. In the sea its light swims after her, three squares behind.
const R = Math.round
const radius = 92
const behind = 3 * size
const burning = 0xffb45e

const brass = ({ d }, w, h) => {
  d(ink, 1, h - 3, w - 2, 3)
  d('#d6a066', 2, h - 2, w - 4, 1)
  d(ink, 4, h - 9, 4, 7)
  d('#a8714f', 5, h - 9, 2, 7)
  d('#ffcc87', 5, h - 9, 1, 6)
  d(ink, 2, h - 10, 8, 3)
  d('#d6a066', 3, h - 9, 6, 1)
  d(ink, 3, 2, 6, h - 11)
  d('#e8cf98', 4, 3, 4, h - 12)
  d('#fff3bb', 4, 3, 1, h - 12)
  d(ink, 6, 1, 1, 2)
}

function flame(b, x, y, t, calm) {
  const lean = calm ? 0 : R(1.2 * Math.sin(t * 5) + 0.6 * Math.sin(t * 7.3))
  b.d('#ff8a4d', x - 2, y - 5, 4, 5)
  b.d('#ffcc87', x - 1, y - 6, 2, 5)
  b.d('#ffcc87', x - 1 + lean, y - 8, 1, 3)
  b.d('#fff3bb', x - 1, y - 4, 2, 3)
}

const follow = {
  size: [14, 12],
  begin(it) {
    it.path = null
    it.asked = -9
  },
  swim(it, w, dt) {
    const h = w.hero
    const { line } = it.land.state
    it.content = Math.hypot(h.x - it.x, h.y - it.y) < 30 * size
    const goal = [Math.max(line + 14, h.x - h.dir * behind), h.y - 22]
    const [dx, dy] = [goal[0] - it.x, goal[1] - middleOf(it)]
    const far = Math.hypot(dx, dy)
    if (Math.abs(dx) > 6) it.dir = Math.sign(dx)
    else it.dir = Math.sign(h.x - it.x) || 1
    if (far < 5) return
    // Straight to her, and round corners if that does not do.
    if (it.path?.length) {
      if (along(w, it, it.path, 118, dt) || far < 2 * size) it.path = null
      return
    }
    const pace = Math.min(118, far * 2.4)
    const hit = swim(w, it, (dx / far) * pace, (dy / far) * pace, dt)
    if (!(hit.x || hit.y) || far < 3 * size || w.time < it.asked + 1) return
    it.asked = w.time
    const at = (col, row) => Math.hypot(col * size + 8 - goal[0], row * size + 12 - goal[1]) < 1.6 * size
    it.path = wayTo(w, it, at)
  },
  paint(it, b, w, t, x, y) {
    const calm = w.reduced
    const bob = calm ? 0 : R(1.5 * Math.sin(t * 2))
    drawFish(b.ctx, 'lamp', x, y + bob, it.dir ?? 1, calm ? 0 : Math.floor(t * 3))
    const front = x + (it.dir ?? 1) * 9
    emit(b.ctx, front, y - 16 + bob, radius, burning, 1.2)
  },
}

/** Goes out for nothing, and moths know it. */
export function candlestick(options) {
  return crossing({
    id: 'candlestick',
    name: 'candlestick',
    w: 12,
    h: 18,
    weight: 0.5,
    paint: brass,
    light: (it) =>
      it.fish
        ? { x: it.x + (it.dir ?? 1) * 9, y: it.y - 16, radius }
        : { x: it.x, y: it.y - 20, radius, hot: true },
    live(it, b, w, t, x, y) {
      flame(b, x, y - 17, t, w.reduced)
      emit(b.ctx, x, y - 20, radius, burning, 1.2)
    },
    fish: follow,
    ...options,
  })
}
