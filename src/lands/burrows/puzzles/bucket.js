import { at } from '../../kit/place.js'
import { hatch } from '../../kit/parts/gates/hatch.js'
import { heightMarks } from '../../kit/parts/notes/heights.js'
import { note } from '../../kit/parts/notes/note.js'
import { stone } from '../../kit/parts/loads/stone.js'
import { cage, drums, tub } from '../parts/cage.js'
import { letdown } from '../parts/letdown.js'
import { looseBoard } from '../parts/looseboard.js'
import { cupboard, preserves } from '../parts/pantry.js'
import { papers } from '../texts.js'

/** @type {any} None of these marks is the last one: that hangs in another land. */
const ages = { id: 'pantry-marks', from: 10, to: 12, dx: 8 }

// Puzzle 11. Today the chain ends in rock. On the old page it goes on, over two drums, to a cage, and what lies
// in the tub today pulls that cage up. A stone by hand is too fast for her: the slow root brings it later.
export const bucket = [
  at(124, 70, tub({ id: 'tub-11', dx: 6 })),
  at(128, 71, cage({ id: 'cage', of: 'tub-11' })),
  at(126, 61, drums({ of: 'tub-11', lifts: 'cage', dy: 10 })),
  at(130, 71, stone({ id: 'doorstop' })),
  at(132, 71, cupboard({ stop: 'doorstop', dx: -8 })),
  // The way out. It gives as soon as somebody stands on it from above, and from then on a rope hangs there.
  at(122, 65, hatch({ when: 'pantry', style: 'wood' })),
  at(122, 64, looseBoard({ id: 'loose-board', sets: 'pantry', dx: 8 })),
  at(122, 70, letdown({ long: 9, short: 6, sets: 'pantry', free: true, dx: 8 })),
  // Secret 17.
  at(128, 64, preserves({ dy: -6, dx: 6 })),
  at(124, 64, heightMarks(ages)),
  at(
    121,
    64,
    note({ id: 'plums', title: papers.plums.title, leaves: papers.plums, lies: 'pinned', dx: 2 }),
  ),
]
