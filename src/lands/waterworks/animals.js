import * as life from '../kit/parts/creatures/index.js'
import { at } from '../kit/place.js'
import { shoal } from './parts/shoal.js'
import { striders } from './parts/striders.js'

// Who lives in the rooms besides those who have a part in it all: at least one in each.
const { snail, frog, moths, mouse, pigeon, spider } = life

const small = [
  at(18, 15, snail()),
  at(78, 11, frog()),
  at(112, 12, moths({ count: 7 })),
  at(152, 13, mouse({ nest: -60 })),
  at(185, 13, frog()),
  at(162, 13, frog()),
  at(28, 35, mouse({ nest: 60 })),
  at(66, 35, snail({ way: -1 })),
  at(140, 27, moths({ count: 9 })),
  at(182, 35, pigeon()),
  at(168, 51, mouse({ nest: -30 })),
  at(33, 71, mouse({ nest: 40 })),
  at(104, 73, snail()),
  at(110, 65, spider({ drop: 40 })),
  at(160, 73, frog()),
  at(176, 73, frog()),
]

const swimming = [
  shoal({ of: 't', from: 24, to: 58, floor: 60, count: 13 }),
  shoal({ of: 'n', from: 82, to: 118, floor: 60, count: 11 }),
  shoal({ of: 'n', from: 122, to: 156, floor: 59, count: 11 }),
  shoal({ of: 'w', from: 123, to: 144, floor: 73, count: 8 }),
  shoal({ of: 'w', from: 172, to: 196, floor: 74, count: 9 }),
  shoal({ of: 'b', from: 57, to: 69, floor: 20, count: 5 }),
]

const rowing = [
  striders({ of: 'b', from: 50, to: 68, floor: 20 }),
  striders({ of: 'n', from: 84, to: 114, floor: 60, count: 5 }),
  striders({ of: 'n', from: 124, to: 156, floor: 60, count: 5 }),
  striders({ of: 't', from: 12, to: 56, floor: 60, count: 6 }),
  striders({ of: 'w', from: 172, to: 195, floor: 74 }),
]

export const animals = [small, swimming, rowing]
