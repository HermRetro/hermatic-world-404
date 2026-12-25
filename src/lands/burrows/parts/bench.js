import { ink } from '../../../art/brush.js'
import { decor } from '../../kit/paint/decor.js'

/** Where somebody writes down what mushrooms do: a plank on two boxes, a pot of tea, and all the notes so far. */
export const bench = (more = {}) => ({
  w: 58,
  h: 40,
  ...more,
  kind: decor({
    w: 58,
    h: 40,
    paint(b, w, h) {
      for (const x of [4, 42]) {
        b.d(ink, x, h - 17, 12, 17)
        b.d('#6d3945', x + 1, h - 16, 10, 15)
        b.d('#9f514b', x + 1, h - 16, 10, 2)
        b.d('#452b3e', x + 1, h - 9, 10, 1)
        b.d('#ffcc87', x + 5, h - 12, 2, 1)
      }
      b.d(ink, 0, h - 21, w, 5)
      b.d('#c57351', 1, h - 20, w - 2, 3)
      b.d('#ffcc87', 1, h - 20, w - 6, 1)
      // The notes, tied up by years.
      for (let n = 0; n < 5; n++) {
        const lean = [0, 1, -1, 2, 0][n]
        b.d(ink, 3 + lean, h - 25 - n * 4, 16, 5)
        b.d(n % 2 ? '#e8c79a' : '#fff3bb', 4 + lean, h - 24 - n * 4, 14, 3)
        b.d('#c9a27a', 4 + lean, h - 22 - n * 4, 14, 1)
      }
      b.d('#a04a68', 10, h - 41 + 1, 2, 20)
      // Tea, in a pot that has seen worse.
      b.disk(ink, 47, h - 25, 6, 5)
      b.disk('#4a9392', 47, h - 25, 5, 4)
      b.d('#99e3ca', 44, h - 28, 4, 1)
      b.d(ink, 45, h - 31, 4, 2)
      b.d(ink, 52, h - 27, 4, 2)
      b.d(ink, 26, h - 25, 6, 4)
      b.d('#fff3bb', 27, h - 25, 4, 3)
    },
  }),
})
