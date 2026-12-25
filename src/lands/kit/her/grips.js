import { clamp } from '@hermretro/hermatic-engine/core/math'
import { sense } from '../sense.js'
import { cellOf } from './cells.js'

// Where her hand belongs on a thing.

/** In the cells of her picture. A kind may say it with `grip(it, h)`, otherwise it is where the thing is nearest. */
export function gripOf(it, h) {
  if (!it) return [-2, 24]
  if (it.kind.grip) return cellOf(h, ...it.kind.grip(it, h))
  // A socket says where its mouth is. For an outline the word only tells that it has one.
  if (Array.isArray(it.mouth)) return cellOf(h, it.x + it.mouth[0], it.y + it.mouth[1])
  const [wide, tall] = [Math.max(0, it.w / 2 - 3), Math.max(3, it.h - 3)]
  return cellOf(
    h,
    clamp(h.x + h.dir * 8, it.x - wide, it.x + wide),
    clamp(h.y - sense(h) * 15, it.y - tall, it.y - 3),
  )
}

const reach = Math.PI / 4

const start = (h, x, radius) => Math.acos(clamp((h.x + h.dir * 11 - x) / radius, -0.6, 0.6)) - reach / 2

// The next hand takes over at each whole number.
export const eighthsOf = (h, x, radius, turn) => turn * 8 - start(h, x, radius) / reach

/**
 * @param {any} h
 * @param {number[]} middle
 * @param {number} radius
 * @param {number} turn
 *
 * Hand over hand at the lower edge of a wheel, an eighth of it at a time: the hand that holds it and the one that
 * goes back. `turn` counts whole turns, `round` is its middle.
 */
export function wheeled(h, [x, y], radius, turn) {
  const from = start(h, x, radius)
  const eighths = eighthsOf(h, x, radius, turn)
  const n = Math.floor(eighths)
  const at = (part) => {
    const a = from + part * reach
    return [x + radius * Math.cos(a), y + radius * Math.sin(a)]
  }
  const both = [at(eighths - n), at(1 - eighths + n)]
  return n % 2 ? both.reverse() : both
}
