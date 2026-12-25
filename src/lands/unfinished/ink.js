import { at } from '../kit/place.js'
import { pot } from './parts/pot.js'
import { roller } from './parts/roller.js'
import { potShelf } from './parts/shelf.js'

// What the language of this land needs to work: four pots, the shelves they go home to, and the roller that calls
// them all back.
export const inks = [
  at(43, 53, roller({ id: 'roller', home: 'ink-shelf' })),
  at(51, 53, potShelf('ink-shelf')),
  at(158, 35, potShelf('street-shelf')),
  at(7, 53, pot(1)),
  at(51, 53, { ...pot(2), dx: -8 }),
  at(110, 45, pot(3)),
  at(170, 47, pot(4)),
]
