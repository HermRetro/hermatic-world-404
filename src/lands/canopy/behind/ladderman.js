import { poses } from '../../kit/behind/marks.js'
import { toward } from '../../kit/numbers.js'
import { sound } from '../../kit/behind/stage.js'
import { airs } from '../look/distance.js'

// On a far tree a very small somebody carries a ladder up a ladder, ties it on top and comes down for the next.
// When the houses of the Street wake up again one ladder after the other is missing there. While she sits still he
// stops as well: he has seen that somebody is looking.
const R = Math.round
const { rim, shade } = airs.far
const step = 13
const wait = 2.6
const pace = 11

const man = poses(12, 14, ({ d }, n) => {
  const [a, c] = n ? [-1, 1] : [1, -1]
  d('#1c1838', -1, -9, 3, 3)
  d('#c2453f', -2, -10, 4, 1)
  d('#1c1838', -2, -6, 4, 4)
  d('#1c1838', -2, -2 + Math.min(0, a), 1, 2)
  d('#1c1838', 1, -2 + Math.min(0, c), 1, 2)
  d('#d99a72', 1, -8)
})

const act = {
  name: 'ladderman',
  start(it) {
    it.at = 0
    it.way = 1
    it.idle = 0
    it.held = 0
    it.extra = 0
  },
  many: (it, w) => {
    const lit = w.on(it.land, 'homes') ? 7 : String(it.land.kept.bells ?? '').length
    return 12 - lit
  },
  hold(it) {
    it.at = 60
    it.way = 1
  },
  step(it, w, dt) {
    const top = (act.many(it, w) + it.extra) * step
    it.held = toward(it.held, w.quiet >= 1 ? 1 : 0, dt * 3)
    if (it.held > 0.5) return
    if (it.idle > 0) {
      it.idle -= dt
      if (it.idle > 0) return
      // One more on top; by the time he comes with the next the lowest has gone home.
      if (it.at > 1) {
        it.extra = it.extra ? 0 : 1
        sound(it, w, 'knock', { volume: 0.25 })
        it.way = -1
      } else it.way = 1
      return
    }
    it.at += it.way * pace * dt
    if (it.at >= top || it.at <= 0) {
      it.at = Math.max(0, Math.min(top, it.at))
      it.idle = wait
    }
  },
  paint(it, b, s) {
    const { d } = b
    const [x, y] = [R(it.x), R(it.y)]
    const many = act.many(it, s.w) + it.extra
    for (let n = 0; n < many; n++) {
      const u = x + ((n * 5) % 3) - 1
      const v = y - (n + 1) * step
      d(n % 2 ? rim : '#94625f', u - 3, v - 1, 1, step + 1)
      d(shade, u + 3, v - 1, 1, step + 1)
      for (let i = 2; i < step; i += 4) d(rim, u - 3, v + i, 6, 1)
      d('#c2453f', u - 4, v - 1, 9, 1)
    }
    const foot = y - R(it.at)
    const going = it.idle <= 0 && it.held < 0.5
    man(b.ctx, x, foot, going && Math.floor(it.at / 4) % 2 ? 1 : 0, it.way < 0)
    // Up with one on his shoulder, down without.
    if (it.way < 0) return
    b.line('#94625f', x - 6, foot - 2, x + 5, foot - 15, 1)
    b.line(rim, x - 3, foot, x + 8, foot - 13, 1)
    for (let i = 0; i < 4; i++) d(rim, x - 5 + i * 3, foot - 3 - i * 4, 3, 1)
  },
}

/** `x`, `y` is the foot of his ladder. */
export const ladderman = (options) => ({ act, ...options })
