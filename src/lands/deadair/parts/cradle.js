import { ink } from '../../../art/brush.js'
import { decor } from '../../kit/paint/decor.js'

const [wide, tall] = [96, 40]
const iron = ['#4a4566', '#7d7497', '#c9c3da']

/** What the piece of the moon lies in: two horns of iron on a sledge, lined with felt. */
const kind = decor({
  w: wide,
  h: tall,
  layer: -6,
  paint({ d, line }) {
    d(ink, 8, tall - 8, wide - 16, 8)
    d(iron[1], 9, tall - 7, wide - 18, 5)
    d(iron[2], 9, tall - 7, wide - 18, 1)
    for (const side of [0, 1]) {
      const x = (n) => (side ? wide - 1 - n : n)
      line(ink, x(20), tall - 8, x(8), 10, 7)
      line(iron[1], x(20), tall - 8, x(8), 10, 4)
      line(ink, x(30), tall - 8, x(24), 14, 5)
      line(iron[0], x(30), tall - 8, x(24), 14, 3)
      d(ink, side ? wide - 13 : 3, 0, 10, 14)
      d(iron[1], side ? wide - 12 : 4, 1, 8, 12)
      d('#9f514b', side ? wide - 13 : 9, 2, 4, 10)
    }
    d(ink, 12, 10, wide - 24, 6)
    d('#9f514b', 13, 11, wide - 26, 4)
    d('#c57351', 13, 11, wide - 26, 1)
  },
})

export const cradle = (options = {}) => ({ kind, w: 64, h: 28, clears: 46, ...options })
