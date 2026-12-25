import { corner } from '../lattice.js'
import { at } from '../../kit/place.js'
import { chair } from '../../kit/parts/loads/chair.js'
import { chalk, plate } from '../parts/plate.js'

const x = (col) => corner[0] + col * 16
const y = (row) => corner[1] + row * 16

// Puzzle 8: stand in the wall. The chain moves the lines by a square: the first wall comes, the second goes. She
// is always on the wrong side, unless she stands where the first wall wants to be while she pulls.
export const album = [
  at(136, 38, plate({ id: 'plate', roof: 80, clock: [-64, -36], beyond: [x(146) + 8, x(152), y(42)] })),
  // The left edges of both walls: one lies beside a line and one on it.
  at(137, 41, chalk({ dx: -8 })),
  at(144, 41, chalk({ dx: -8 })),
  // Whoever takes this instead of standing there herself is right as well.
  at(141, 41, { ...chair(), id: 'album-chair' }),
]
