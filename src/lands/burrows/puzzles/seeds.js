import { at } from '../../kit/place.js'
import { bed } from '../parts/bed.js'
import { boot, peg, tub } from '../parts/boot.js'
import { drip } from '../parts/drip.js'

// Puzzles 5 and 6. A bean always has fourteen squares in it. The boot has a hole, so it is empty before she is
// where she wants to have it, unless it goes ahead of her. The seeds themselves lie in the cabinet.
export const seeds = [
  // Under the shaft in Hare's Door, always damp: from here the rope comes into reach.
  at(14, 13, bed({ n: 0 })),
  at(14, 13, drip({ every: 2.4, dx: -8 })),
  // Under the chute of the Seed Store: exactly up to the daylight.
  at(31, 29, bed({ n: 1 })),
  // In the nook of the Hall, dry, with a mouth in the roof over it.
  at(44, 37, bed({ n: 2 })),
  // In the Drip, under the boards of the Hall.
  at(75, 69, bed({ n: 3, side: -1 })),
  at(75, 69, drip({ every: 3, after: 1, dx: 12 })),

  at(20, 29, tub()),
  at(20, 29, drip({ every: 1.8 })),
  at(22, 29, peg({ holds: 'boot' })),
  at(22, 29, boot({ id: 'boot' })),
]
