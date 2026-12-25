import { at } from '../../kit/place.js'
import { blackBasin, emptyPlank, lastHook, noticer } from '../parts/cloakroom.js'

// Puzzle 11. The rule of the marsh holds for her as well: where the water does not show her, she is not there.
// Without a reflection the stair of fog on the lake is a stair.
export const cloakroom = [
  at(97, 27, emptyPlank({ floor: 47 })),
  at(100, 27, noticer({ watches: -48 })),
  at(97, 46, lastHook),
  blackBasin({ from: 87, to: 98, at: 47, first: 88 }),
]
