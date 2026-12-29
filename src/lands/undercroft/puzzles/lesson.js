import { at } from '../../kit/place.js'
import { boardCord, lessonBoard } from '../parts/lesson.js'
import { prints } from '../texts.js'

// 2. The lesson. It looks like a cipher and is only out of place: what is written is cut across, the lower
// halves hang over the upper ones, and those are a step aside. Whoever puts it right can read every sign that
// broke the same way.
const lines = prints.blackboard.replace('TOP HALF ', 'TOP HALF\n')

export const lesson = [
  at(141, 16, lessonBoard({ id: 'board', sets: 'lesson', text: lines, below: prints.blackboardBelow, corner: prints.blackboardCorner, dx: 10, dy: -6 })), // prettier-ignore
  at(136, 16, boardCord({ id: 'board-slide', dx: 17, reach: 11 })),
  at(146, 16, boardCord({ id: 'board-swap', dx: 8, swaps: true })),
]
