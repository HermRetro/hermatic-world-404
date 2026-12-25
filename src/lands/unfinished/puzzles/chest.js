import { at } from '../../kit/place.js'
import { drawn as papersOf } from '../../kit/text/pages.js'
import drawings from '../drawings.js'
import { note as writing } from '../parts/margin.js'
import { mouse } from '../parts/mouse.js'
import { jugs } from '../parts/jugs.js'
import { tick } from '../parts/tick.js'
import { papers, signs } from '../texts.js'

// 3. It costs the same. A tiny hole takes a whole pot, and it is no thing but a way in: to a mouse in a matchbox. Over
// its bed hangs what helps with the cupboard and with the two towers.
const drawnPapers = papersOf(papers, drawings)

export const chest = [
  at(60, 53, mouse({ id: 'mouse' })),
  at(60, 52, writing({ text: signs.mouse, dx: -22, dy: 2, width: 80 })),
  at(58, 53, jugs({ id: 'jugs', dy: -10, ...drawnPapers.jugs })),
  at(
    54,
    49,
    tick({
      id: 'mouse-house',
      dx: 20,
      dy: 4,
      once: (w, it) =>
        Math.abs(w.hero.x - it.homeX - 72) < 44 && Math.abs(w.hero.y - it.homeY - 64) < 20,
    }),
  ),
]
