import { at } from '../kit/place.js'
import { bough } from './parts/bough.js'
import { curtain } from './parts/curtain.js'

// Every bough that gives way. The letters are those of the design; whoever fills them with stones, birds, bees or
// a goat finds them by their names.
export const boughs = [
  // The Landing: a joke that has begun.
  bough({ id: 'boot-bough', root: 185, tip: 178, row: 50, give: 1.5, stout: 0.8 }),
  // E, First Weights.
  bough({ id: 'first', root: 146, tip: 155, row: 50, crown: 'small' }),
  // K, with the bench of Ash.
  bough({ id: 'bench', root: 185, tip: 174, row: 29, nest: true, stout: 1.1 }),
  // A and B: their crowns can be let down into the draught.
  bough({ id: 'draught', root: 133, tip: 126, row: 29, crown: true }),
  bough({ id: 'draught-2', root: 93, tip: 85, row: 29, crown: true, held: 'bees' }),
  // H, in front of the Eye.
  bough({ id: 'eye', root: 60, tip: 71, row: 31, nest: true }),
  // C, with too much on it.
  bough({
    era: 'now',
    id: 'curtain',
    root: 43,
    tip: 34,
    row: 11,

    crown: true,
    stout: 1.2,
  }),
  // F, the apple tree.
  bough({ id: 'apple', root: 104, tip: 111, row: 5, crown: true, stout: 0.8 }),
  // G, the Great Bough. It gives more than any other.
  bough({ id: 'great', root: 133, tip: 121, row: 12, give: 3, most: 9, nest: true, stout: 1.5 }),
  at(33, 24, curtain({ on: 'curtain', era: 'now' })),
]
