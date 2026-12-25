import { at } from '../../kit/place.js'
import { sign } from '../../kit/parts/notes/sign.js'
import { beads } from '../parts/beads.js'
import { leaves } from '../parts/leaves.js'
import { nametag } from '../parts/nametag.js'
import { slate } from '../parts/slate.js'
import { labels, signs } from '../texts.js'

// Through the falls one is on the wrong side for the garden over them. On the old page there are no falls there,
// only strings of beads, and whoever walks through those stays as she is.
const land = { at: [1200, 2564] }
const pots = [106.8, 110.2, 111.9, 115.4, 116.6]

export const garden = [
  at(92, 13, sign({ id: 'sign-falls', text: signs.falls, stuff: 'teal' })),
  at(99, 13, beads({ id: 'beads', wide: 4, tall: 5, dx: 8, dy: 0 })),
  leaves({ land, from: 107, to: 109, top: 1, bottom: 9.5 }),
  pots.map((col, n) =>
    nametag({ land, id: 'name-' + n, col, row: 0, words: labels.pots[n], arrow: n === pots.length - 1 }),
  ),

  // The slates of Ren: at the end of the Plughole, beside his door, and in the garden he waters from below.
  at(8, 10, slate('slate1', { turned: true })),
  at(31, 18, slate('slate2', { turned: true })),
  at(108, 1, slate('slate3', { turned: true })),
]
