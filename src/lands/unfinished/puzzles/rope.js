import { at } from '../../kit/place.js'
import { note } from '../../kit/parts/notes/note.js'
import { papers } from '../papers.js'
import { toss } from '../parts/toss.js'

// 13. A long arm. The ring of the rope hangs higher than she reaches, but a pot can be thrown. Up there lies a folded
// sheet that knows something about the towers.
export const rope = [
  at(
    24,
    55,
    toss({
      high: 98,
      missed: [
        [-19, 112],
        [17, 130],
        [-13, 142],
      ],
    }),
  ),
  at(28, 44, note({ id: 'folded', look: 'blue', leaves: papers.folded })),
]
