import { at } from '../../kit/place.js'
import { door } from '../../kit/parts/gates/door.js'
import { note } from '../../kit/parts/notes/note.js'
import { sign } from '../../kit/parts/notes/sign.js'
import { ironRing } from '../parts/ship/ring.js'
import { ship } from '../parts/ship/ship.js'
import { papers } from '../papers.js'
import { signs } from '../texts.js'

// Puzzle 10, the fourth rope, and what is in the hold of the Punctual.
const hold = {
  d: door({ id: 'hold', side: 'right', tall: 3 }),
  // On the captain's table, and on the wall beside it.
  n: note({ id: 'log', ...papers.log, dy: -22 }),
  p: sign({ text: signs.passengers, look: 'panel', stuff: 'brass', font: 'small', up: 34 }),
}

export const fourthRope = [
  at(259, 57, ship({ id: 'ship', sets: 'ship', obeys: 'ship', things: hold })),
  at(244, 58, ironRing({ id: 'iron-ring' })),
].flat()
