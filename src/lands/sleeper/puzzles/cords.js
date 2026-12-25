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
  at(30, 23, redCord({ carriage: 0, long: 2, text })),
  at(76, 30, redCord({ carriage: 1, long: 1, text, plate: [-24, -41] })),
  at(86, 23, redCord({ carriage: 2, long: 8, text })),
  at(149, 22, redCord({ carriage: 3, long: 9, text })),
  at(186, 30, redCord({ carriage: 4, long: 1, text, plate: [0, -34] })),
  at(205, 22, redCord({ carriage: 5, long: 9, text: signs.diningCord, plate: [33, -6] })),
  at(264, 30, redCord({ carriage: 6, long: 1, text })),
  at(303, 28, redCord({ carriage: 7, long: 3, text })),
  at(354, 22, redCord({ carriage: 8, long: 9, text: signs.worksCord, plate: [-46, -30] })),
  at(366, 22, redCord({ carriage: 9, long: 9, text })),
]

const strips = [
  [26, 29, 0],
  [59, 29, 0],
  [103, 27, 0],
  [138, 28, 0],
  [180, 29, -4],
  [221, 28, 6],
  [257, 29, -4],
  [313, 24, 6],
  [333, 29, 2],
  [367, 27, 0],
].map(([col, row, dy], carriage) => at(col, row, strip({ carriage, dy: dy - 3 })))

const plate = (col, text, up) => at(col, 33, label({ text, look: 'brass', up, free: true, era: 'now' }))

export const cordsAndStrips = [
  cords,
  strips,
  at(58, 24, chorus()),
  plate(18, signs.shelf, 54),
  plate(34, signs.barrier, 66),
  plate(43, signs.behindBarrier, 66),
]
