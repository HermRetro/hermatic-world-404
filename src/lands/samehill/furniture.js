import { at } from '../kit/place.js'
import { campfire } from '../kit/parts/fire/campfire.js'
import { lamp } from '../kit/parts/lamps/lamp.js'
import { deadPine, nestTree, prop } from './parts/deadwood.js'
import { boots, picture } from './parts/homely.js'
import { tree } from './parts/tree.js'

// What gives light, what carries her or a rope, and what tells of whoever lives under the hill. The one lamp on the crest is in parts/hill-lamp.js.
export const furniture = [
  at(217, 24, campfire({ n: 1 })),
  at(29, 35, campfire({ n: 2 })),
  at(133, 19, tree()),
  at(22, 32, nestTree()),
  at(225, 26, deadPine()),
  at(214, 23, prop()),
  // Under the hill somebody has left the light on.
  at(143, 22, lamp({ look: 'paper', cord: 14 })),
  at(133, 23, picture()),
  at(128, 24, boots()),
  // From the canvas, once the post under it is whole. Until then somebody else does the shining up there.
  at(38, 33, lamp({ look: 'lantern', cord: 4, free: true, when: 'home:overflow-5' })),
]
