import { at } from '../../kit/place.js'
import { sign } from '../../kit/parts/notes/sign.js'
import { handBell } from '../parts/bell.js'
import { cushion } from '../parts/cushion.js'
import { doorEar, strip } from '../parts/ledger.js'
import { signs } from '../texts.js'

// Where would you have to stand? She carries a bell, the three stones of the room answer it, and the door writes
// down how late each of them was. The first strip is answered from the deep floor, just right of the low stone.
// The second one has a rest in it: the low stone has to lie under felt, and the place is on the shelf.
export const fifthCup = [
  at(125, 67, handBell({ id: 'hand-bell' })),
  at(
    149,
    71,
    strip({
      id: 'first-row',
      pins: { low: 0.45, middle: 1.15, high: 2.1 },
      sets: 'ledger',
      shown: true,
    }),
  ),
  at(149, 73, strip({ id: 'second-row', pins: { middle: 0.7, high: 2.9 }, sets: 'cup' })),
  at(150, 67, sign({ id: 'ledger-words', text: signs.ledger, up: 8 })),
  // It hears for both, at the door.
  at(154, 73, doorEar({ id: 'door-ear', dx: 8 })),
  // Felt grows in the Deaf Room, and somebody has sewn it.
  at(29, 65, cushion({ id: 'cushion' })),
]
