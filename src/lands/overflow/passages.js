import { at } from '../kit/place.js'
import { basin } from '../kit/parts/currents/basin.js'
import { gate } from '../kit/parts/gates/gate.js'
import { big } from '../kit/parts/squares/big.js'
import { drain } from './parts/drain.js'
import { fall } from './parts/fall.js'
import { grate } from './parts/grate.js'
import { post } from './parts/post.js'
import { trap } from './parts/trap.js'

// Every way in and out, and what closes a way inside the land. World pixels are those of AGREED.md.
export const passages = [
  // Down from the burrows, and back up beside the hole. Halfway up is shelf b.
  fall({ id: 'fall', x: -1056, y: 2244, to: { x: -1056, y: 2564 } }),
  at(
    104,
    55,
    post({ id: 'top', dx: 8, to: { x: -960, y: 2116 }, halfway: [5.4, -43], into: 'burrows' }),
  ),

  // The bath water of the works: a fall into the basin, and paddles up to the plughole.
  drain({
    id: 'drain',
    when: 'waterworks/drain',
    into: 'waterworks',
    x: -848,
    y: 3652,
    to: [
      { x: -848, y: 2480 },
      { x: 860, y: 2400 },
      { x: 1040, y: 2320 },
      { x: 1040, y: 2148 },
    ],
  }),
  at(99, 74, basin({ id: 'basin', w: 40, h: 7, when: 'waterworks/drain' })),
  at(111, 13, grate({ id: 'shelf-grate', wide: 4 })),
  at(112, 56, grate({ id: 'grate' })),

  // The piece of lake. Until it is told to be let go it lies in the cradle, see index.js.
  at(46, 35, big({ art: 'overflow', when: 'free' })),

  // From the Margin down to the counter.
  at(35, 36, trap({ id: 'hatch', sets: 'hatch', wide: 4, style: 'iron' })),

  // The two doors that puzzles open: the Site Map and Nobody's Room.
  at(40, 25, gate({ id: 'map-door', when: 'map', tall: 4, style: 'wood' })),
  at(41, 75, gate({ id: 'nobody-door', when: 'nobody', tall: 3, style: 'brass' })),
]
