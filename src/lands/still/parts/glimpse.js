import { warm } from '@hermretro/hermatic-engine/rendering/batch'
import { emit } from '../../../lighting/lights.js'
import { leftOf } from '../../kit/tiles.js'

// A thin light that comes out from under something shut. It does not flicker and does not care what time it is.
/** @type {[string, number][]} */
const steps = [
  ['#8f4d49', 25],
  ['#d99a5f', 17],
  ['#ffe3a3', 10],
  ['#fff3bb', 5],
]

const kind = {
  layer: -2,
  paint(it, b) {
    const x = leftOf(it.land.col0 + it.square[0])
    const y = Math.round(it.y)
    for (const [color, long] of steps) b.d(color, x, y - (long < 11 ? 2 : 1), Math.min(it.long, long), 1)
    emit(b.ctx, x + 6, y - 2, 34, warm, 0.6)
  },
}

/** On the floor of its square, from the left edge on and at most so `long`. */
export const glimpse = (more = {}) => ({ kind, w: 26, h: 3, long: 25, ...more })
