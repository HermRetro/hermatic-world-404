import { at } from '../kit/place.js'
import { door } from '../kit/parts/gates/door.js'
import { gate } from '../kit/parts/gates/gate.js'
import { hatch } from '../kit/parts/gates/hatch.js'
import { big } from '../kit/parts/squares/big.js'
import { lever } from '../kit/parts/switches/lever.js'
import { bellpull, cage } from './parts/cage.js'
import { cradle } from './parts/cradle.js'
import { cover } from './parts/cover.js'

const floors = [16, 28, 36, 56, 72, 96]

// Every way in and out that is more than an opening, and what closes a way inside the land.
export const passages = [
  // The mast: five floors and the high sill between the two halves of the Aerials.
  at(140, 95, cage({ id: 'cage', dx: -8, floors, when: 'cage' })),
  [
    [134, 95],
    [134, 55],
    [134, 71],
    [134, 35],
    [134, 15],
  ].map(([col, row], n) => at(col, row, bellpull({ id: 'bell-' + n, dx: n === 4 ? 16 : 6 }))),

  // Down from the Interval into the Duct, and from there out below.
  at(129, 55, lever({ id: 'flap-lever', dx: -10, sets: 'flap', keep: true })),
  at(125, 56, hatch({ id: 'flap', when: 'flap', wide: 4, style: 'wood' })),
  at(148, 71, lever({ id: 'shaft-lever', sets: 'shaft', keep: true, dx: 8 })),
  at(151, 72, hatch({ id: 'shaft', when: 'shaft', wide: 4, style: 'iron' })),
  at(120, 75, door({ id: 'bar', side: 'right', tall: 4, style: 'iron' })),

  // The hatch for two, and what hides the room under it.
  at(100, 94, hatch({ id: 'two', when: 'two', wide: 2, style: 'wood' })),
  at(101, 97, cover({ id: 'den-cover', dx: 8, cols: 8, rows: 3, shaft: 1, when: 'two' })),

  // The store, and the piece of the moon that goes from there to the shore fire.
  at(120, 15, gate({ id: 'store', when: 'carrier', tall: 4, style: 'iron' })),
  at(113, 15, cradle({ id: 'cradle', dx: -8 })),
  at(85, 14, big({ art: 'deadair', when: 'rail', free: true, clears: 58 })),
]
