import { at } from '../../kit/place.js'
import { ball } from '../../kit/parts/loads/ball.js'
import { square } from '../../kit/parts/squares/square.js'
import { circled } from '../look/circled.js'
import { col, row } from '../look/place.js'
import { beside } from '../notes.js'
import { compasses } from '../parts/compasses.js'
import { inked } from '../parts/ink.js'
import { prints } from '../texts.js'

// 10. Something round. There is no ring at all at the Last Line, only compasses that go round whatever keeps still. She
// is the point: with a pot on her head she sits down, gets a circle drawn round her and fills it. It is a paper moon, and
// she rides it to the ledge where the square sleeps.
const spot = [212, 33]
const r = 24
const circle = Array.from({ length: 33 }, (_, n) => [
  Math.round(r * Math.cos((n / 16) * Math.PI)),
  Math.round(-r + r * Math.sin((n / 16) * Math.PI)),
])

export const moon = [
  at(
    202,
    33,
    compasses({
      id: 'compasses',
      circle: 'circle',
      moon: 'moon',
      range: [col(205), col(221)],
      usual: [col(spot[0]) + 8, row(spot[1] + 1)],
    }),
  ),
  at(
    ...spot,
    inked({
      id: 'circle',
      lines: [circle],
      ring: [0, -r],
      becomes: { paint() {} },
      along: ['moon'],
      // Nobody takes the ink out of what she stands on. From beside it she can.
      when: ({ hero }) => hero.ground?.name !== 'moon',
      on: 'compasses',
      at: ({ centre, x, y }) => [centre[0] - x, centre[1] - y],
    }),
  ),
  at(...spot, { ...ball({ look: 'moon' }), id: 'moon', gone: true }),
  beside(210, 27, prints.lastLine.compasses),
  at(208, 33, circled('snail', 17)),
  at(214, 33, circled('bird', 20)),
  at(219, 33, circled('flower', 12)),
  at(220, 27, square({ art: 'unfinished-2', roam: 0 })),
]
