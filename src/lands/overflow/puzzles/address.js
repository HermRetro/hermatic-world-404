import { at } from '../../kit/place.js'
import { address, keycap } from '../parts/address.js'
import { cord } from '../parts/cord.js'
import { siteMap } from '../parts/site-map.js'

// 10, Nobody is home. A sentence as a key: the comb over the gap fits only one row of the words that lie about
// in this land. It is written from the hanging step, and once it is right it is a bridge to the blue door.
export const homeAddress = [
  at(61, 27, address({ id: 'address', slot: 15, sets: 'map' })),
  at(77, 25, keycap({ id: 'key-back', of: 'address', does: 'back', dx: -5 })),
  at(79, 25, keycap({ id: 'key-enter', of: 'address', does: 'enter', dx: -1 })),
  // Kicked down from up here the step has a way up for good.
  at(81, 25, cord({ id: 'step-cord', long: 25, side: 1, w: 18, reach: 4 })),
  // Behind the door: the only wall in the world that knows what is still missing.
  at(30, 25, siteMap({ id: 'site-map', dx: 8 })),
]
