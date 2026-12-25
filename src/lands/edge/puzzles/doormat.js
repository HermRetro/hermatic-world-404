import { at } from '../../kit/place.js'
import { sign } from '../../kit/parts/notes/sign.js'
import { boot, mat, scraper, wayHome } from '../parts/doormat.js'
import { signs } from '../texts.js'

// Puzzles 1 and 2: the road sits down with her, and a bell calls the ground and not somebody.
export const doormat = [
  at(49, 43, mat({ id: 'mat' }), wayHome({ id: 'called', of: 'doormat' })),
  at(53, 43, scraper({ dx: -2 })),
  // Thrown at the bell it rings it as well as a hand does, and then she stands on the slab already.
  at(54, 43, boot({ id: 'boot', dx: -2 })),
  // The lid of the shaft beside it: only one of the two signs tells the truth.
  at(39, 33, sign({ text: signs.above, stuff: 'white' })),
  at(43, 36, sign({ text: signs.below, look: 'panel', stuff: 'white', up: 8, dx: -4 })),
]
