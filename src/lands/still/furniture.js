import { at } from '../kit/place.js'
import { campfire } from '../kit/parts/fire/campfire.js'
import { clock } from './parts/clock.js'
import { glimpse } from './parts/glimpse.js'
import { held } from './parts/held.js'
import { oldBell } from './parts/oldbell.js'
import { lies, trickle } from './parts/sand.js'

// Only what the language of the land needs to be read, and the fires. Everything that makes rooms lived in is
// still to come.
export const furniture = [
  at(130, 33, campfire({ n: 1 })),
  at(122, 65, campfire({ n: 2 })),
  at(12, 23, campfire({ n: 3 })),

  // The scale of the fall. The storeys that move have their own.
  at(135, 33, clock({ lift: 68 })),
  at(127, 10, clock({ lift: 56 })),
  at(132, 65, clock({ lift: 72 })),
  at(29, 65, clock({ lift: 70 })),
  at(28, 55, clock({ lift: 60 })),
  at(91, 52, clock({ stick: true, lift: 30 })),

  // From the underside of the Lip into the Glass, and out of its neck.
  trickle({ col: 119, from: 40, to: 48 }),
  trickle({ col: 130, from: 50, to: 66 }),
  at(130, 49, lies.above),
  at(130, 65, lies.below),

  at(140, 49, oldBell()),

  // Two places where time is another matter: the Watch Room behind its flap, and the wine room.
  at(6, 23, glimpse({ long: 14 })),
  at(24, 73, glimpse({ when: '!cellar' })),

  held(),
]
