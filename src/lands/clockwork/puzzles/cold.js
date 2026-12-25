import { listener } from '../../kit/parts/tapes/listener.js'
import { pour } from '../../kit/parts/currents/pour.js'
import { vessel } from '../../kit/parts/water/vessel.js'
import { at } from '../../kit/place.js'
import { blowoff } from '../parts/blowoff.js'
import { curtain } from '../parts/curtain.js'
import { footprints } from '../parts/footprints.js'
import { bands, icefall } from '../parts/icefall.js'
import { iceTray } from '../parts/icewheel.js'
import { gearing, shutter } from '../parts/shutter.js'
import { skaters } from '../parts/skaters.js'
import { train } from '../parts/train.js'

// Puzzle 4: a fire that cannot be brought to the boiler, because water falls before it. To make it warm she has to
// make it colder first. Standing or sitting, she drives the wheel that shuts the winter out or the one that lets
// it in.

export const letTheColdIn = [
  at(26, 49, shutter({ id: 'shutter', by: 'cold-train', dx: 8, dy: 8 })),
  at(
    24,
    55,
    train({
      id: 'cold-train',
      h: 100,
      plan: [
        [0, 43, 32, { way: 1 }],
        [71, 73, 16, { name: 'shuts' }],
        [71, 13, 16, { name: 'opens' }],
      ],
      open: [
        [48, 50],
        [48, 36],
      ],
      bars: [[0, 43, 0, 92]],
      adorn: gearing,
    }),
  ),
  at(27, 55, footprints({ seat: true })),

  // Everything wet in the room, and what hangs on the same pipe in the next one.
  vessel({
    id: 'pool',
    era: 'now',
    parts: [[8, 56, 20, 58]],
    ice: 'cold',
    freezes: 4,
  }),
  at(
    12,
    55,
    icefall({ id: 'fall', era: 'now', dx: -8, dy: 3, h: 307, treads: [18, 66, 114, 162, 210, 258] }),
  ),
  at(14, 55, skaters({ id: 'skaters', era: 'now', dx: 0, dy: 0, w: 208 })),
  at(22, 55, iceTray({ id: 'tray', dx: -5 })),
  at(34, 47, pour({ id: 'leak', when: '!cold', wide: 6 })),
  at(38, 65, pour({ id: 'drops', when: '!cold', wide: 40 })),
  at(34, 47, bands({ wide: 12 })),
  at(38, 65, bands({ wide: 46 })),
  at(38, 65, curtain({ id: 'icicles', wide: 3, long: 7 })),

  // Another way to wake it: it likes one tune.
  at(4, 73, listener({ id: 'horn', tune: 'ember', form: 'horn', sets: 'heat' })),

  // Warm as far as the pipes go: down in the Case as well.
  at(86, 51, blowoff({ nth: 0 })),
  at(106, 76, blowoff({ nth: 1 })),
  at(134, 76, blowoff({ nth: 3 })),
  at(156, 51, blowoff({ nth: 2 })),
]
