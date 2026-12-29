import { ink } from '../../../art/brush.js'
import { at } from '../../kit/place.js'
import { decor } from '../../kit/paint/decor.js'
import { gift } from '../../kit/parts/finds/gift.js'
import { loaf } from '../../kit/parts/loads/loaf.js'
import { finches } from '../parts/finches.js'
import { hillGoat } from '../parts/hillgoat.js'
import { onLine, pegs } from '../parts/pegs.js'
import { sleeve } from '../parts/sleeve.js'

// How to Get a Hill Down. The finches of the Great Bough would come if the wind over the crowns were held back, the
// crown that could do it hangs three trees away, and nothing up here is as heavy as a stone. But something eats.

// Somebody is coming back for this.
const cloth = decor({
  w: 56,
  h: 26,
  layer: -1,
  paint(b) {
    for (let u = 0; u < 52; u += 4)
      for (let v = 0; v < 2; v++) {
        const red = ((u >> 2) + v) % 2
        b.d(ink, 2 + u, 21 + v * 2, 4, 3)
        b.d(red ? '#e0483f' : '#fff3bb', 2 + u, 21 + v * 2, 4, 2)
      }
    // A jug and a cup, and where the bread lies nothing.
    b.d(ink, 3, 8, 11, 14)
    b.d('#5fb7c6', 4, 10, 9, 11)
    b.d('#a5d8d8', 4, 10, 2, 10)
    b.d('#2f7f97', 11, 11, 2, 10)
    b.d('#fff3bb', 4, 9, 9, 1)
    b.d(ink, 14, 12, 3, 6)
    b.d('#5fb7c6', 14, 13, 2, 4)
    b.d(ink, 43, 14, 8, 8)
    b.d('#ffcc87', 44, 15, 6, 6)
    b.d('#c57351', 44, 15, 6, 1)
  },
})

// It has been up there before.
const bites = decor({
  w: 50,
  h: 40,
  layer: 1,
  paint(b) {
    for (const [x, y] of [[9, 38], [13, 37], [16, 38], [33, 38], [38, 37], [36, 38]]) {
      b.d(ink, x - 1, y - 1, 4, 3)
      b.d('#6d3945', x, y - 1, 2, 1)
      b.d('#ffcc87', x + 1, y - 3, 2, 2)
    }
  },
}) // prettier-ignore

const tree = 103 - 111
export const hillPuzzle = [
  at(100, 11, { kind: cloth, w: 56, h: 26, dy: 2, era: 'now' }),
  at(100, 11, loaf({ id: 'loaf', era: 'now' })),
  at(103, 8, { kind: bites, w: 50, h: 40, dy: 2, era: 'now' }),
  at(103, 5, { kind: bites, w: 50, h: 40, dy: 2, era: 'now' }),
  at(
    111,
    11,
    hillGoat({
      id: 'goat',
      era: 'now',
      weight: 2,
      keen: 120,
      bough: 'apple',
      path: [
        [tree * 16, -3 * 16],
        [tree * 16, -6 * 16],
      ],
    }),
  ),
  at(117, 9, sleeve({ id: 'sleeve', dx: -7, era: 'now' })),
  at(121, 11, finches({ bough: 'great', feels: 11 })),
  at(132, 8, pegs({ id: 'pegs', era: 'now' })),
  at(132, 8, gift({ id: 'umbrella', gear: 'umbrella', from: onLine, era: 'now' })),
]
