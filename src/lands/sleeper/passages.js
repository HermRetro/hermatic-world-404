import { at } from '../kit/place.js'
import { campfire } from '../kit/parts/fire/campfire.js'
import { door } from '../kit/parts/gates/door.js'
import { gate } from '../kit/parts/gates/gate.js'
import { hatch } from '../kit/parts/gates/hatch.js'
import { platform } from '../kit/parts/travel/index.js'
import { bellows } from './parts/bellows.js'
import { net } from './parts/net.js'

const left = 6960

// The stove of the van and the fire under a tin lid in Odile's garden.
const fires = [at(14, 33, campfire({ n: 1 })), at(169, 33, campfire({ n: 2 }))]

const coach = at(4, 33, platform({ stop: 'veranda', dx: -8 }))

// The gap before carriage 3 has none until the luggage has gone: it is packed full.
const leather = [38, 78, 118, 238, 318, 358].map((col, n) =>
  at(col + 1, 29, bellows({ id: 'bellows-' + n, note: n })),
)

const doors = [
  // Hangs across the upper half of the way; under it she crawls through.
  at(36, 31, gate({ id: 'barrier', free: true, era: 'now', when: 'barrier', tall: 2, style: 'brass' })),
  at(80, 33, door({ id: 'frozen', era: 'now', side: 'right', tall: 4, style: 'iron' })),
  at(120, 33, door({ id: 'latch', era: 'now', side: 'right', tall: 4 })),
  at(280, 33, gate({ id: 'luggage', era: 'now', when: 'gangway', tall: 4, style: 'wood' })),
  at(362, 33, door({ id: 'cab', side: 'right', tall: 4, sets: 'cab', style: 'brass' })),
  // The flap for the mail, and the door of compartment 4.
  at(151, 34, hatch({ id: 'flap', era: 'now', when: 'flap', wide: 4, style: 'iron' })),
  at(266, 28, hatch({ id: 'four', when: 'four', wide: 2, style: 'wood' })),
]

const nets = [
  net({
    id: 'net',
    x: left - 112,
    y: -1612,
    cols: 16,
    rows: 9,
    to: left + 70,
    irons: [
      [left - 230, left - 74],
      [left - 90, left - 14],
    ],
  }),
]

export const passages = [fires, coach, leather, doors, nets]
