import { cream, ink } from '../../../art/brush.js'
import { spring } from '../../kit/parts/movers/spring.js'

// Where the ground has not been filled in there is only one sheet, held at both ends. It gives and throws her up.
const made = spring({ style: 'mattress' })
const R = Math.round
const kind = {
  ...made.kind,
  paint(it, { d }) {
    const [x, y] = [R(it.x), R(it.y)]
    const half = it.w / 2
    const flat = Math.max(-4, R(it.flat))
    for (let u = -half; u <= half; u++) {
      const bend = 1 - (u / half) ** 2
      const v = y - it.h + R(flat * bend + 3 * bend - 3)
      d(ink, x + u, v - 1, 1, 5)
      d(cream, x + u, v)
      d('#a9cdf0', x + u, v + 1, 1, 2)
    }
    for (const way of [-1, 1]) {
      d(ink, x + way * half - 3, y - it.h - 6, 7, y - (y - it.h) + 6)
      d('#ed965b', x + way * half - 2, y - it.h - 5, 5, it.h + 4)
      d('#ffcc87', x + way * half - 2, y - it.h - 5, 5, 1)
    }
  },
}
export const sag = (options) => ({ ...made, w: 90, h: 14, power: 3, ...options, kind })
