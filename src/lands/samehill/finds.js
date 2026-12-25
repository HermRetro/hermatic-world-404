import { at } from '../kit/place.js'
import { odd } from '../kit/parts/finds/odd.js'
import { lanternFar } from '../kit/behind/index.js'
import { odds } from '../odds.js'
import { byTheWay } from './parts/by-the-way.js'
import { cellarTable } from './parts/cellar-table.js'
import { crestLife } from './parts/crest-life.js'
import { hollow } from './parts/hollow.js'
import { lastPost } from './parts/last-post.js'
import { nest } from './parts/nest.js'
import { softLife } from './parts/soft-way.js'
import * as traces from './parts/traces.js'

// Everything that can be found on Same Hill besides the hills themselves, by where it is: from the marsh to the
// lookout, then what lies under it.
const [left, top] = [-12240, -316]

export const finds = [
  lastPost,
  crestLife,
  cellarTable,
  softLife,
  hollow,
  nest,
  byTheWay,
  // The ticket lies in the lost property office, which nobody can get into today.
  at(9, 32, odd(odds.samehill)),
]

/** Whoever goes by far behind the smoke stops when she sits down on the crest, and points at the pipe. */
export const watchers = [
  lanternFar({
    id: 'lantern:samehill',
    on: 'the same hill again',
    // On the crest of the largest of them. Any nearer to her, her own hill would be in front of it.
    x: left + 116 * 16,
    from: { x: left + 144.5 * 16, y: top + 20 * 16 },
    hint: { x: left + 137.5 * 16, y: top + 20 * 16 },
  }),
]

export const { step } = traces
