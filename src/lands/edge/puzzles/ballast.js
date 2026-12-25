import { at } from '../../kit/place.js'
import { page } from '../../kit/parts/finds/page.js'
import { gliderParts } from '../parts/gliderparts.js'
import { flap, heap, wedge } from '../parts/letterbox.js'

// Puzzle 6: a stone in the middle of the slab takes away two thirds of what she weighs at its end, and so it
// comes down at the slot in the cliff. In there the stone is wanted once more.
/** The hollow the chute ends in, in world pixels. */
const hollow = [9680 + 110 * 16, -1180 + 89 * 16]

export const ballast = [
  at(78, 55, gliderParts({ id: 'glider-parts' })),
  at(112, 82, flap({ id: 'flap' })),
  at(116, 82, wedge({ id: 'wedge', sets: 'chute', to: hollow })),
  at(109, 88, heap({ dx: 8, when: 'chute' })),
  at(110, 88, page({ id: 'page:cal-5', when: 'chute' })),
]
