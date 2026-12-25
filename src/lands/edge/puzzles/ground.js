import { at } from '../../kit/place.js'
import { chalkstone } from '../parts/chalkstone.js'

// What lies on the ground of the first half of the land for more than one of its riddles.
export const ground = [
  at(63, 33, chalkstone({ id: 'stone-horn' })),
  at(68, 72, chalkstone({ id: 'stone-keys' })),
  at(87, 55, chalkstone({ id: 'stone-porch' })),
]
