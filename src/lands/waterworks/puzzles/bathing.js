import { note } from '../../kit/parts/notes/note.js'
import { at } from '../../kit/place.js'
import { footbath, soap, towels } from '../parts/fullcup.js'
import { gutter, laundry } from '../parts/overrun.js'
import { toadBath } from '../parts/toad.js'

// Puzzles 1 to 3: what water does before one knows the house. The tap that brings the water of the other tub, the
// bath in which she counts, and the pool that has to be too full.
const toad = [at(26, 15, toadBath()), at(29, 7, note({ id: 'page:kit-1', lies: 'leaning' }))]

const cup = [
  at(75, 35, footbath({ dx: 8 })),
  at(79, 35, towels({ dx: -4 })),
  at(79, 35, note({ id: 'page:nell-2', lies: 'pinned', when: 'cup', dx: -14 })),
  at(75, 32, soap({ id: 'soap' })),
]

const over = [
  at(44, 12, gutter({ dx: 8, path: [[45, 13], [45, 18.4], [5.6, 18.4], [5.6, 33.2]] })), // prettier-ignore
  at(6, 35, laundry()),
]

export const bathing = [toad, cup, over]
