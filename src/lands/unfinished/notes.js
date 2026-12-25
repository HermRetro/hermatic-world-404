import { at } from '../kit/place.js'
import { note, block } from './parts/margin.js'
import { prints, signs } from './texts.js'

// What somebody has written beside the drawings, in a quick hand, so as not to forget it. `at` is the upper left
// corner of the writing. Duck, dog, can, bench and compasses bring theirs along with their drawings.
const { curl, firstThings, inkRoom, dogRoom, hall, street, lastLine } = prints
export const beside = (col, row, text, more = {}) => [
  at(col, row, note({ text, era: 'now', ...more })),
  // On the old page there is a note already, and it says the same everywhere.
  at(col, row, note({ text: prints.old, era: 'then' })),
]

export const notes = [
  beside(28, 51, curl.rope),
  beside(62, 26, firstThings.stair, { width: 74 }),
  beside(76, 32, firstThings.tree, { arrow: [-0.4, 0.4, -1.6, 0.9] }),
  beside(47, 23, firstThings.cliff),
  beside(53, 50, inkRoom.mouseHole),
  at(
    43,
    43,
    block({
      lines: [inkRoom.sheet, inkRoom.drawn, inkRoom.check, inkRoom.scale],
      later: [2, 'checked', inkRoom.checked],
    }),
  ),
  beside(101, 43, dogRoom.bookcase),
  beside(131, 51, prints.hatch, { arrow: [-0.2, 0.6, -1.2, 2.6] }),

  beside(94, 29, hall.towerA),
  beside(123, 29, hall.towerB),
  beside(95, 25, hall.heightA),
  beside(125, 26, hall.heightB),
  beside(109, 10, hall.between),

  beside(153, 26, signs.street, { width: 150 }),
  beside(165, 29, street.bench, { dy: -2 }),
  beside(163, 34, street.manhole, { arrow: [1, 0.8, 1.6, 1.6] }),
  beside(183, 25, street.house),
  beside(163, 43, prints.cellar),
  beside(233, 35, lastLine.horizon),
]
