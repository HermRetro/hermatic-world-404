import { at } from '../../kit/place.js'
import { gnome } from '../../kit/parts/loads/gnome.js'
import { kitchen } from '../parts/kitchen.js'
import { knotgate } from '../parts/knotgate.js'
import { gramophone, ham, shelves } from '../parts/larder.js'
import { pot } from '../parts/pot.js'

// Puzzle 9. She does not play here, the ceiling does. She only sets the table.
export const table = [
  at(45, 73, kitchen({ sets: 'kitchen' })),
  at(54, 67, knotgate({ when: 'kitchen' })),
  // Three stand on the sill in the wrong order. A large one is under the drip in Blanket, see bless.js.
  at(43, 73, pot({ id: 'pot-1', sort: 'large' })),
  at(45, 73, pot({ id: 'pot-2', sort: 'lessLarge' })),
  at(49, 73, pot({ id: 'pot-3', sort: 'lessSmall' })),
  // Nobody has ever asked the mayor about his hat.
  at(93, 56, gnome({ id: 'mayor', seat: 20 })),
  at(93, 55, pot({ id: 'pot-5', sort: 'small', hat: true, free: true, dy: -17 })),
  // What the gate has kept from everybody: the larder.
  at(52, 67, shelves({ dx: -10 })),
  at(46, 67, ham({ dy: -6, dx: 12 })),
  at(43, 67, gramophone({ dx: 2 })),
]
