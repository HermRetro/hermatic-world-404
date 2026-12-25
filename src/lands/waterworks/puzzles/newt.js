import { at } from '../../kit/place.js'
import { hole } from '../../kit/parts/squares/hole.js'
import { square } from '../../kit/parts/squares/square.js'
import { dinnerBell } from '../parts/dinnerbell.js'
import { newt } from '../parts/newt.js'
import { back } from '../parts/newtback.js'
import { newtLight } from '../parts/newtlight.js'
import { tankLamp } from '../parts/tanklamp.js'

// 9, The Sixth Mark. The gauge of the Tank says one and its tap says none: the last mark is somebody. It has to be
// rung for from the Nave while both waters stand equally high.
export const sixth = [
  at(38, 50, newt()),
  at(108, 59, back()),
  at(151, 35, dinnerBell({ id: 'nave-bell', sets: 'call-n' })),
  at(62, 35, dinnerBell({ id: 'cabin-bell', sets: 'call-t', card: true })),
  at(27, 59, tankLamp({ id: 'tank-lamp', tall: 22, sets: 'lamp' })),
  // It shines in the light of the lamp and plays dead before.
  at(34, 59, square({ art: 'waterworks-2', roam: 0, trust: 'lamp' })),
  // Its hole is in the room that has always been half full, and behind it burns the lamp under the pool.
  at(77, 14, hole({ art: 'waterworks-2', view: 'room' })),
  at(60, 11, newtLight({ pool: 130, when: 'home:waterworks-2' })),
]
