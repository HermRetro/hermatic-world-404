import { gold } from '@hermretro/hermatic-engine/rendering/batch'
import { ink, peach, cream } from '../../../art/brush.js'
import { emit } from '../../../lighting/lights.js'

const R = Math.round
const lap = 4

/**
 * The key Up with a small sun that goes round it: held here, it lets the hours go by. `t` stands at 0 with
 * reduced motion, and the sun beside the key then.
 */
export function hoursKey(b, x, y, t) {
  const { d } = b
  d(ink, x - 9, y - 10, 19, 21)
  d(peach, x - 8, y - 9, 17, 18)
  d(ink, x - 7, y - 8, 15, 16)
  for (let i = 0; i < 4; i++) d(cream, x - i, y - 5 + i, 1 + 2 * i, 1)
  d(cream, x - 1, y - 1, 3, 6)
  const a = (t / lap - 0.125) * 2 * Math.PI
  const u = x + R(19 * Math.cos(a))
  const v = y + R(19 * Math.sin(a))
  d(ink, u - 3, v - 2, 7, 5)
  d(ink, u - 2, v - 3, 5, 7)
  d('#ffcf6d', u - 2, v - 1, 5, 3)
  d('#ffcf6d', u - 1, v - 2, 3, 5)
  d(cream, u - 1, v - 1, 2, 2)
  emit(b.ctx, u, v, 12, gold, 0.5)
}
