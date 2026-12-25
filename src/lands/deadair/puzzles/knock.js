import { at } from '../../kit/place.js'
import { handOf, pane, seat } from '../parts/glass.js'
import { grains } from '../parts/grains.js'

// 13, The Whole of It. What is written over the way in, a quarter of it on every channel, is what one does to a
// glass with somebody behind it.
export const knock = [
  at(104, 87, grains({ id: 'grains' })),
  at(105, 35, pane({ id: 'glass', dx: -8 })),
  at(106, 35, seat({ id: 'glass-chair' })),
  at(80, 62, handOf({ id: 'hand' })),
]
