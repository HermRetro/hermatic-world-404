import { at } from '../kit/place.js'
import { campfire } from '../kit/parts/fire/campfire.js'

// The three fires. Nobody lit the third; its place in the cliff is found and not reached.
export const furniture = [
  at(24, 42, campfire({ n: 1 })),
  at(155, 33, campfire({ n: 2 })),
  at(92, 21, campfire({ n: 3 })),
]
