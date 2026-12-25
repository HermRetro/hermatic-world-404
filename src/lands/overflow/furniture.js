import { at } from '../kit/place.js'
import { campfire } from '../kit/parts/fire/campfire.js'
import { bin } from './parts/bin.js'
import { cube } from './parts/cube.js'
import { porthole } from './parts/porthole.js'
import { rule } from './parts/rule.js'

export const furniture = [
  at(87, 51, campfire({ n: 1 })),
  at(197, 55, campfire({ n: 2 })),
  at(141, 36, bin({ id: 'bin', dx: 8 })),
  at(97, 73, cube({ id: 'sea', wide: 12, tall: 12 })),
  at(237, 46, porthole({ id: 'round-window', dx: 6 })),
  // Whatever the hillside does behind it, there is always a way up and down beside the track.
  at(230, 55, rule({ id: 'rule', tall: 33 })),
]
