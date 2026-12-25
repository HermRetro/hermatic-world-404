import { at } from '../../kit/place.js'
import { needles } from '../parts/needles.js'
import { shelfFrog } from '../parts/shelf-frog.js'

// 1, the frog. Nothing has to be done here: brush the needles or strike the open book, and look what falls off
// its shelf when the sound has got there. 2, the Gap, is made of two stones and the leaves of passages.js.
export const shiftChange = [
  at(24, 13, needles({ id: 'needles', dx: -4, gap: 3, whole: 'home:mines-1' })),
  at(
    34,
    9,
    shelfFrog({
      id: 'shelf-frog',
      keen: 24,
      whole: 'home:mines-1',
      lands: [31, 32],
      climbs: [
        [26, 29],
        [34, 26],
        [26, 23],
        [35, 20],
        [26, 17],
      ],
    }),
  ),
]
