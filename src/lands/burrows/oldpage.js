import { at } from '../kit/place.js'
import { label } from '../kit/parts/notes/label.js'
import { sign } from '../kit/parts/notes/sign.js'
import { bootHooks, clerk, farm, infirmary, lostCounter, pillow, porterLodge, queue, slippers } from './parts/lodgers.js' // prettier-ignore
import { prints, signs } from './texts.js'

// What stood here: the cellars of the town in the trees, in the busy hour before supper. Only the handheld shows it.
const era = 'then'

const lodge = [at(135, 14, porterLodge({ dx: 0 })), at(130, 14, queue({ dx: 8 }))]

// One label for each case, with whose it is and where they live. Nobody has come for the button yet.
const cases = [
  ...[25, 23, 21, 19, 17, 15, 13, 11].map((col) => [col, 47]),
  [24, 53],
  [22, 53],
  [14, 53],
  [12, 53],
]
/** The window is small, so only the label she stands before is in it. */
const near = (w, it) => Math.abs(w.hero.x - it.x) < 15
const office = [
  at(6, 53, lostCounter({ dx: 0 })),
  at(6, 53, sign({ text: signs.counter, look: 'panel', stuff: 'wood', font: 'small', width: 76, up: 40, era })), // prettier-ignore
  cases.map(([col, row], n) =>
    at(col, row, label({ text: prints.tags[n], look: 'tag', width: 66, up: 22, era, when: near })),
  ),
]

const cellars = [
  at(16, 31, clerk({ dx: -8 })),
  at(93, 71, infirmary({ dx: 6 })),
  at(127, 71, bootHooks({ dx: 0 })),
  at(130, 55, farm({ dx: 0 })),
  at(139, 90, sign({ text: signs.dropThen, points: 1, era })),
]

const chamber = [at(11, 91, pillow({ dx: 0 })), at(3, 92, slippers({ dx: 2 }))]

export const oldPage = [lodge, office, cellars, chamber]
