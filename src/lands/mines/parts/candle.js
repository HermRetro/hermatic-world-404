import { emit } from '../../../lighting/lights.js'
import { ink } from '../../../art/brush.js'
import { iron } from '../../kit/parts/rides/art.js'
import { listening } from './passing.js'

// A candle on a bracket. Its flame leans away from every sound that goes by, and burns higher after it: along
// a row of them one sees where the sound is, and from which side it came.
const R = Math.round
const lasts = 1.4

const kind = {
  start(it) {
    listening.start(it)
    it.from = 1
  },
  hear(it, w, { x }) {
    it.reached = w.time
    it.from = x < it.x ? 1 : -1
  },
  layer: -5,
  light: (it) => ({ x: it.x, y: it.y - it.tall - 8, radius: 46, hot: true }),
  paint(it, b, w) {
    const [x, y] = [R(it.x), R(it.y)]
    const { d } = b
    // The bracket, let into the pillar, and what has run down on it for years.
    d(ink, x - 6, y - 3, 13, 5)
    d(iron.face, x - 5, y - 2, 11, 2)
    d(iron.light, x - 5, y - 2, 11, 1)
    d(ink, x - 2, y + 1, 5, 7)
    d(iron.dark, x - 1, y + 1, 3, 6)
    d(ink, x - 3, y - 2 - it.tall, 7, it.tall)
    d('#d6c6d2', x - 2, y - 2 - it.tall, 5, it.tall)
    d('#a98f9e', x + 1, y - 2 - it.tall, 2, it.tall)
    d('#d6c6d2', x - 4, y - 5, 2, 4)
    d('#a98f9e', x + 4, y - 4, 1, 5)
    const past = w.time - it.reached
    const moved = past < lasts ? 1 - past / lasts : 0
    const lean = w.reduced
      ? 0
      : it.from * 4 * moved * Math.cos(past * 5) + 0.6 * Math.sin(w.time * 2.2 + x)
    const high = 6 + R(5 * moved)
    const foot = y - 3 - it.tall
    d(ink, x, foot - 1, 1, 2)
    for (let n = 0; n < high; n++) {
      const half = n < 2 ? 1 : (1 - n / high) * 2.2
      const u = R(x + (lean * n) / high)
      d(n < 2 ? '#ed965b' : '#ffcc87', u - half, foot - 1 - n, 2 * half + 1)
      if (n > 0 && n < high * 0.55) d('#fff3bb', u, foot - 1 - n)
    }
    emit(b.ctx, x, foot - 4, 40 + 24 * moved, 0xffcc87, 0.5 + 0.35 * moved)
  },
}

/** Its square is where the bracket is. @param {{ tall?: number, [more: string]: any }} [options] */
export const candle = ({ tall = 9, ...more } = {}) => ({ kind, tall, w: 12, h: 22, free: true, ...more })
