import { at } from '../../kit/place.js'
import { stone } from '../../kit/parts/loads/stone.js'
import { stuck } from '../parts/stout.js'

// Puzzle 4. From behind he only gets stuck more firmly. What frees him has to come from the daylight, and one
// of the two small mouths over the street leads there. The other brings things to where he can reach them.
export const row = [
  at(38, 14, stuck({ id: 'tunnel', who: 'stout', sets: 'stout', dx: 8 })),
  at(73, 4, stone({ id: 'row-stone' })),
]
