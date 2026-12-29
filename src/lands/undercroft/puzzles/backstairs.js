import { dryingRack } from '../parts/chalk.js'
import { cup } from '../../kit/parts/finds/cup.js'
import { at } from '../../kit/place.js'
import { arrival } from '../parts/arrival.js'
import { slot } from '../parts/slot.js'

// 11. The back stairs. On the old page a balcony hangs three squares over the lane, and there she cannot jump. So
// she jumps now and arrives then, and up the old stair is the kitchen of Number 9.

export const backstairs = [
  at(98,55,dryingRack({id:'rack'})),
  at(104, 55, slot()),
  at(112, 49, arrival({ id: 'kitchen', sets: 'kitchen', w: 160, h: 60 })),
  // One bowl on the dresser, and from her first visit on a second beside it.
  at(106, 49, cup({ warm: true, dy: -30, dx: 6, free: true, era: 'now' })),
  at(107, 49, cup({ warm: true, dy: -30, dx: 6, free: true, era: 'now', only: 'kitchen' })),
]
