import { at } from '../../kit/place.js'
import { hole } from '../../kit/parts/squares/hole.js'
import { square } from '../../kit/parts/squares/square.js'
import { bread, supper } from '../parts/bread.js'
import { guide } from '../parts/guide.js'
import { signpost } from '../parts/signpost.js'
import { signs } from '../texts.js'

// Puzzle 1, and the first thing that anybody learns here: sit still, and what ran away comes back. Beside it a
// table under a small mouth, with a fire at the other end of the root.
export const moleEnd = [
  at(147, 14, guide({ id: 'guide', to: 116, nest: 40, range: 26, gathers: false, era: 'now' })),
  at(155, 14, square({ art: 'burrows-1', roam: 8, trust: (w) => w.hero.x > -3280 + 16 * 153 })),
  at(132, 14, hole({ art: 'burrows-1' })),
  at(134, 13, signpost({ text: signs.moleEnd, points: -1, when: 'home:burrows-1' })),
  at(122, 9, supper({ holds: 'loaf', dx: 6 })),
  at(122, 9, bread({ id: 'loaf', dx: 6 })),
]
