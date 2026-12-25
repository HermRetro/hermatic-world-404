import { ink, peach, cream } from '../../../art/brush.js'
import { spring } from '../../kit/parts/movers/spring.js'

// A cushion with a tassel at each corner. It has been outside for a long time and has a lot of spring in it.
const base = spring({ power: 5, style: 'mattress' })

const kind = {
  ...base.kind,
  paint(it, b) {
    const x = Math.round(it.x)
    const flat = Math.round(Math.max(-3, Math.min(6, it.flat)))
    const top = Math.round(it.y) - 15 + flat
    const tall = 14 - flat
    const wide = 17 + Math.max(0, flat >> 1)
    b.d(ink, x - wide - 1, top + 2, 2 * wide + 2, tall - 3)
    b.d(ink, x - wide + 1, top, 2 * wide - 2, tall + 1)
    b.d('#a45658', x - wide, top + 3, 2 * wide, tall - 5)
    b.d('#a45658', x - wide + 2, top + 1, 2 * wide - 4, tall - 1)
    b.d('#cf6a5d', x - wide + 2, top + 1, 2 * wide - 6, 4)
    b.d(peach, x - wide + 3, top + 1, 2 * wide - 12, 1)
    for (let u = -12; u <= 12; u += 6) b.d('#6b3440', x + u, top + 3, 1, tall - 5)
    b.d(cream, x - 1, top + (tall >> 1), 3, 2)
    for (const side of [-1, 1])
      for (const v of [2, tall - 2]) {
        b.d(ink, x + side * (wide + 2) - 2, top + v - 2, 4, 5)
        b.d(peach, x + side * (wide + 2) - 1, top + v - 1, 2, 3)
      }
    // Moss, where it has grown in.
    b.d('#55603f', x + 6, top + tall - 4, 9, 2)
    b.d('#a9a25a', x + 8, top + tall - 5, 4, 1)
  },
}

export const cushion = (more = {}) => ({ ...base, kind, w: 30, h: 14, ...more })
