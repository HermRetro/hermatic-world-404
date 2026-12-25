import { at } from '../kit/place.js'
import { campfire } from '../kit/parts/fire/campfire.js'
import { lamp } from '../kit/parts/lamps/lamp.js'
import { deadPine, nestTree, prop } from './parts/deadwood.js'
import { tree } from './parts/tree.js'

/** The lamp is out in the second hill, until it is hers, and in the last one. */
const lit = (w) => {
  const { hill } = w.lands.get('samehill').kept
  return hill !== 8 && (hill !== 2 || !!w.on(w.lands.get('samehill'), 'lamp'))
}

// Only what gives light, and what carries her or a rope.
export const furniture = [
  at(217, 24, campfire({ n: 1 })),
  at(29, 35, campfire({ n: 2 })),
  at(146, 19, lamp({ id: 'lamp', look: 'street', radius: 150, when: lit, page: ['now', 'tall'] })),
  at(134, 19, lamp({ id: 'lamp-turned', look: 'street', radius: 150, when: lit, page: 'turned' })),
  at(133, 19, tree()),
  at(22, 32, nestTree()),
  at(225, 26, deadPine()),
  at(214, 23, prop()),
  // Under the hill somebody has left the light on.
  at(143, 22, lamp({ look: 'paper', cord: 14 })),
  at(38, 33, lamp({ look: 'lantern', cord: 4 })),
]
