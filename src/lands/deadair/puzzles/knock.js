import { at } from '../../kit/place.js'
import { handOf, pane, seat } from '../parts/glass.js'
import { grains } from '../parts/grains.js'

// 13, The Whole of It. Four broadcasts share a single rhythm with the glass in the Dead Spot.
export const knock = [
  at(88, 97, grains({ id: 'grains' })),
  at(105, 35, pane({ id: 'glass', dx: -8 })),
  at(106, 35, seat({ id: 'glass-chair' })),
  at(80, 62, handOf({ id: 'hand' })),
]
