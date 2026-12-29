import { at } from '../../kit/place.js'
import { label } from '../../kit/parts/notes/label.js'
import { chorus } from '../parts/chorus.js'
import { redCord } from '../parts/cord.js'
import { strip } from '../parts/strip.js'
import { signs } from '../texts.js'

// In every carriage hangs a red cord, and over its lower windows the strip that says where everything is.
// The square of a cord is the first one under the ceiling, that of a strip the middle of its lower edge.
const text = signs.cord
const cords = [
  at(30, 25, redCord({ carriage: 0, long: 1, text, plate: [36, -32] })),
  at(77, 30, redCord({ carriage: 1, long: 1 })),
  at(86, 23, redCord({ carriage: 2, long: 8 })),
  at(151, 22, redCord({ carriage: 3, long: 9 })),
  at(181, 30, redCord({ carriage: 4, long: 1 })),
  at(205, 22, redCord({ carriage: 5, long: 9, text: signs.diningCord, plate: [36, -32] })),
  at(263, 30, redCord({ carriage: 6, long: 1, dx: 6 })),
  at(303, 28, redCord({ carriage: 7, long: 3 })),
  at(354, 22, redCord({ carriage: 8, long: 9, text: signs.worksCord, plate: [-46, -30] })),
  at(365, 22, redCord({ carriage: 9, long: 9 })),
]

const strips = [
  [26, 29, 0],
  [59, 29, 0],
  [103, 27, 0],
  [138, 28, 0],
  [177, 29, -4],
  [221, 28, 6],
  [257, 29, 3],
  [313, 24, 6],
  [333, 29, 2],
  [371, 27, 2],
].map(([col, row, dy], carriage) => at(col, row, strip({ carriage, dy: dy - 3 })))

const plate = (col, text, up) => at(col, 33, label({ text, look: 'brass', up, free: true, era: 'now' }))

export const cordsAndStrips = [
  cords,
  strips,
  at(58, 24, chorus()),
  plate(18, signs.shelf, 54),
  plate(34, signs.barrier, 66),
]
