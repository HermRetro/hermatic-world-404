import { at } from '../../kit/place.js'
import { chime } from '../../kit/parts/tapes/chime.js'
import { chalkstone } from '../parts/chalkstone.js'
import { rick } from '../parts/rick.js'
import { wednesday } from '../parts/wednesday.js'

// Puzzle 7. The goat always takes the other end and weighs twice as much as she does, so the slab before the
// Porch goes where she does not stand. A little left of its middle, and both come down in the hay.
export const hay = [
  at(120, 71, rick({ sets: 'hay', hides: ['stone-hay', 'hay-bell'] })),
  at(88, 55, wednesday({ porch: [89, 56, 1], rock: [112, 72, -1] })),
  // What the hay was hiding.
  at(124, 71, chalkstone({ id: 'stone-hay' })),
  at(126, 71, { ...chime({ form: 'triangle', range: 256 }), id: 'hay-bell' }),
]
