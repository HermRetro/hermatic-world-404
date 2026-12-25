import { at } from '../../kit/place.js'
import { note } from '../../kit/parts/notes/note.js'
import { chimney, smallHall } from '../parts/chimney.js'
import { hearth } from '../parts/hearth.js'
import { pinkPebble } from '../parts/weight.js'

// Puzzle 8. The same rule the other way round: where the front desk stands the sea has a small library, and what
// goes into its chimney comes down the hearth of the large one. The line has to stand between the two, at column
// 47 to 50, or the hearth is as wet as the rest.
export const hearthside = (papers) => [
  at(44, 37, hearth({ id: 'hearth', sets: 'hearth' })),
  at(50, 33, chimney({ id: 'chimney' })),
  at(49, 36, smallHall({ id: 'small-hall', dx: 5 })),
  ...[59, 66].map((col, n) => at(col, 37, pinkPebble({ id: 'pebble-' + (n + 1), dx: 3 * n }))),
  at(
    43,
    48,
    note({ id: 'stitching', title: papers.stitching.title, look: 'torn', leaves: [papers.stitching] }),
  ),
]
