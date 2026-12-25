import { at } from '../../kit/place.js'
import { skySquare } from '../../kit/parts/finds/skysquare.js'
import { note } from '../../kit/parts/notes/note.js'
import { greatKite, lineEnd, winch } from '../parts/kite/great.js'
import { horns } from '../parts/kite/horns.js'
import { papers } from '../papers.js'

// Puzzle 11, the lid: the line of the great kite does not have to end at the winch.
export const theLid = [
  at(221, 11, greatKite({ id: 'great-kite', by: ['crown'], dx: -6 })),
  at(220, 11, winch({ id: 'winch' })),
  at(220, 11, lineEnd({ id: 'line-end', to: -14.5, until: 'lid', dx: 0 })),
  at(205, 11, horns({ id: 'horns', sets: 'lid', dx: 8, free: true })),
  at(209, 17, skySquare({ sky: 'storm' })),
  at(207, 17, note({ id: 'saucepans', ...papers.storm, dy: -22 })),
]
