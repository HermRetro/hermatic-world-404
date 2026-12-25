import { at } from '../../kit/place.js'
import { dialPointer } from '../parts/pointer.js'
import { bobBrake, heavyBob, lid, sundial } from '../parts/sundial.js'

// 6. Low light. The coin of light lies in one of six niches, and a pendulum points at two places. Whoever has
// swung as far as the light and leaves the bob alone finds the lid across the room open, and gets there only by
// doing nothing: every push spoils the swing.
//
// Column and row of a lid, how high it is, and on which side of it the wall is.
const niches = [
  [53, 9, 2, -1],
  [52, 6, 4, -1],
  [59, 3, 3, 1],
  [71, 3, 3, -1],
  [78, 6, 4, 1],
  [77, 9, 2, 1],
]

export const lowlight = [
  at(65, 0, sundial({ id: 'dial', swings: 'heavy-bob', long: 12.4 * 16, dy: -16 })),
  at(65, 0, heavyBob({ id: 'heavy-bob', long: 11, period: 3.4, most: 52, push: 9 })),
  at(68, 15, bobBrake({ dx: -6, swings: 'heavy-bob' })),
  niches.map(([col, row, tall, to], n) => [
    at(col, row, lid({ dial: 'dial', n, tall, to })),
    at(col + to, row, dialPointer({ id: 'pointer-' + n, of: 'dial', n })),
  ]),
]
