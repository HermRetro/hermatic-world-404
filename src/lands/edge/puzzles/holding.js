import { at } from '../../kit/place.js'
import { gone } from '../parts/gone.js'
import { pin } from '../parts/pin.js'

// Puzzle 12. The island lies on somebody's back, and somebody has to be relieved. The house, once its pin is
// out, is as wide as the gap between the needle and the island is high: see parts/house.js and parts/holder.js.
export const holding = [
  at(110, 53, pin({ on: 'house', dx: -8 })),
  // From then on the small slab of the needle would lie under the house.
  at(126, 60, gone({ id: 'fold-gone', what: ['fold'], when: 'held' })),
]
