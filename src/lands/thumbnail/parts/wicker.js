import { ink, peach } from '../../../art/brush.js'
import { load } from '../../kit/parts/loads/load.js'

// A bottle in a basket, as big as a small child and as patient. It does not break: that is what the basket is for.
const paint = ({ d, disk }) => {
  disk(ink, 9, 13, 9, 9)
  disk('#24607f', 9, 13, 8, 8)
  d(ink, 5, 0, 8, 7)
  d('#2f7f97', 6, 1, 6, 6)
  d('#6fb6bd', 6, 1, 2, 9)
  d('#c98446', 7, 0, 4, 2)
  // Two rows over, two rows under.
  d(ink, 0, 10, 18, 11)
  for (let v = 0; v < 9; v += 3)
    for (let u = 0; u < 16; u += 4) {
      d(v % 2 ? '#b98a5e' : '#8a5a4a', 1 + u, 11 + v, 4, 3)
      d('#e6bb87', 1 + u + (v % 2) * 2, 11 + v, 2, 1)
    }
  d(peach, 1, 10, 16, 1)
}

export const wicker = {
  ...load({ name: 'wicker', w: 18, h: 21, weight: 0.8, paint }),
  id: 'wicker-bottle',
}
