import { at } from '../../kit/place.js'
import { chair } from '../../kit/parts/loads/chair.js'
import { load } from '../../kit/parts/loads/load.js'
import { cellarSnail } from '../parts/cellar-snail.js'
import { errand } from '../parts/errand.js'
import { frontDoor } from '../parts/front-door.js'
import { ledgeRing, rails } from '../parts/bridge.js'
import { littleDoor } from '../parts/little-door.js'
import { blue } from '../parts/glass-jar.js'

// The doors of the hill, none of which was ever locked.
export const front = [
  // 1: too small to be there, unless a lantern comes.
  at(186, 50, littleDoor({ id: 'jetty-door', long: 4, gap: [186, 49, 189, 50] })),

  // 2: a wall one brick thick, which only light keeps standing.
  at(128, 55, frontDoor({ id: 'front-door', gap: [128, 49, 128, 55] })),
  at(133, 55, errand),

  // 3: open for as long as somebody is in it.
  at(124, 72, littleDoor({ id: 'snail-door', long: 6, gap: [124, 71, 129, 72], trail: true })),
  at(119, 73, cellarSnail({ id: 'snail', walks: [118, 135], floor: 74, door: [124, 129] })),

  // 5: the ring wants the lamp and the way to the ring wants it out. Something on the mat settles it.
  at(135, 55, { ...chair(), id: 'chair' }),
  at(137, 55, load({ id: 'glass-jar', name: 'jar', w: 12, h: 14, weight: 0.5, paint: blue })),
  at(125, 55, ledgeRing),
  at(117, 56, rails),
]
