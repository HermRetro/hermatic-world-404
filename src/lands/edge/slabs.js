import { at } from '../kit/place.js'
import { chime } from '../kit/parts/tapes/chime.js'
import { house } from './parts/house.js'
import { keys } from './parts/keys.js'
import { slab } from './parts/slab.js'

// All ground that leaves, and the bells that call it back. A slab lies in the row of the floor it is part of;
// its column is its middle one.
const bell = (id, col, floor, more) =>
  at(col, floor - 1, chime({ id, look: 'triangle', range: 256, ...more }))

export const slabs = [
  // Nobody sits on this one. It has no line round it, and comes down beside the table wherever she stands.
  at(22, 34, slab({ id: 'lodger', wide: 4, marked: false, drift: 0 })),
  bell('lodger-bell', 27, 46),

  at(49, 34, slab({ id: 'doormat', wide: 5, like: 'road' })),
  bell('cave-bell', 59, 44),

  at(66, 45, slab({ id: 'swallows', wide: 5, like: 'cave' })),
  bell('hall-bell', 72, 58),

  keys(51, 65),
  bell('keys-bell', 73, 65, { range: 384 }),

  at(63, 22, slab({ id: 'guest', wide: 6, like: 'cave' })),
  bell('horn-bell', 58, 34),

  at(93, 56, slab({ id: 'porch', wide: 7 })),
  bell('porch-bell', 84, 56),

  at(78, 12, slab({ id: 'horn', wide: 7 })),
  bell('top-bell', 69, 12),

  at(110, 50, house()),
  bell('terrace-bell', 96, 50, { dx: -4 }),

  // Two small ones that only go down: from the island to the needle, and from there to the hay.
  at(146, 47, slab({ id: 'island', wide: 3, drift: 0 })),
  bell('island-bell', 152, 45),
  at(126, 61, slab({ id: 'fold', wide: 3, drift: 0 })),

  bell('shelf-bell', 89, 88),
  bell('step-bell', 230, 52),
]
