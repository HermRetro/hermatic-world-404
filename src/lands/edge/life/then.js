import { girlThen } from '../../kit/parts/finds/girl.js'
import { note } from '../../kit/parts/notes/note.js'
import { sign } from '../../kit/parts/notes/sign.js'
import { at } from '../../kit/place.js'
import { guestThen, queueThen, suitcaseThen } from '../parts/queue.js'
import { papers, signs } from '../texts.js'

// Only on the old page: the end of the road as it was meant, with a barrier, a queue, and somebody at its head.
const old = { era: 'then' }

export const then = [
  at(198, 33, suitcaseThen()),
  at(
    198,
    33,
    girlThen({ id: 'girl:edge', does: 'look', sits: true, free: true, dy: -14, says: undefined }),
  ),
  at(196, 33, queueThen()),
  // Hung on a string between the eighth and the tenth.
  at(
    185,
    33,
    note({ id: 'ninth', leaves: papers.ninth, look: 'torn', lies: 'pinned', stays: true, ...old }),
  ),
  at(203, 25, sign({ id: 'barrier', text: signs.barrier, look: 'panel', up: 40, font: 'bold', ...old })),
  at(59, 33, sign({ id: 'inn', text: signs.inn, look: 'board', ...old })),
  at(63, 21, guestThen()),
]
