import { at } from '../kit/place.js'
import { campfire } from '../kit/parts/fire/campfire.js'
import { lamp } from '../kit/parts/lamps/lamp.js'
import { skid } from './parts/glass.js'
import { hungLantern } from './parts/lantern-hook.js'
import { pullLamp } from './parts/pull-lamp.js'
import { viewFrame } from './parts/view-frame.js'
import { bridgeBracket, pierPillar, shaftBeams } from './parts/supports.js'

// The lights. Every one of them is also a piece of ground: what they reach is sharp. Their radius is what the
// plan calls reach, divided by one and an eighth.
export const furniture = [
  at(102, 45, shaftBeams),
  at(108, 73, pierPillar),
  at(112, 57, bridgeBracket(-1)),
  at(123, 57, bridgeBracket(1)),

  // On the path between the summit and the pit.
  at(132, 28, viewFrame),

  at(216, 51, campfire({ n: 1 })),
  at(146, 55, campfire({ n: 2 })),
  // The kiln: until it is built, only its light. The light has to stay fifty pixels over the floor, or the
  // rope in the hole beside it reaches the cellar without anybody having done anything.
  at(149, 55, pullLamp({ id: 'kiln', radius: 150 })),

  at(133, 55, pullLamp({ id: 'lamp-c', letter: 'c', radius: 128 })),
  // Moths sit on it.
  at(105, 41, pullLamp({ id: 'lamp-a', letter: 'a', radius: 149, covered: true })),
  at(119, 41, pullLamp({ id: 'lamp-b', radius: 100, netted: true })),
  // It has to reach the ground before the small door as well: on her knees she gets up no step.
  at(183, 51, pullLamp({ id: 'porch-lamp', letter: 'p', radius: 114 })),
  at(131, 73, pullLamp({ id: 'cellar-lamp', letter: 'k', radius: 114 })),
  at(168, 69, pullLamp({ id: 'nook-lamp', letter: 'n', radius: 100 })),
  at(170, 32, pullLamp({ id: 'flock-lamp', letter: 'f', radius: 92, herds: true })),
  at(188, 31, pullLamp({ id: 'board-lamp', letter: 'b', radius: 128, herds: true })),
  // The last chamber of the album, and the smallest room.
  at(149, 41, lamp({ id: 'album-lamp', look: 'candle', radius: 43 })),
  at(178, 39, lamp({ id: 'small-lamp', look: 'storm', radius: 86 })),

  // Out there it is too windy for moths.
  at(198, 50, hungLantern({ id: 'lantern-1', windy: true })),
  at(104, 71, hungLantern({ id: 'lantern-2' })),

  // The glass between lawn and terrace, and that below the summit.
  at(68, 42, skid),
]
