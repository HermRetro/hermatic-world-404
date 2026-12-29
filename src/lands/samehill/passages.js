import { at } from '../kit/place.js'
import { hatch } from '../kit/parts/gates/hatch.js'
import { big } from '../kit/parts/squares/big.js'
import { clothesline } from './parts/clothesline.js'
import { boltedBelow, fromInside } from './parts/latch.js'
import { roundDoor } from './parts/round-door.js'

const x = (col) => -12240 + col * 16
const y = (row) => -316 + row * 16

// The clothesline, from the highest bough over the shelter to the dead pine. The hanger is up there while the
// tree is tall and stands on its own side, and comes down to be called only once somebody has used it.
const line = at(
  138,
  4,
  clothesline({
    id: 'line',
    concealed: true,
    // It hangs on a bough of the tall tree, and the tree is small in the first two hills.
    free: true,
    sets: 'line',
    when: (w, it) => it.land.state.tree === 'tall' && (w.on(it.land, 'line') || w.hero.y < y(12)),
    to: [
      [76, 14.5, 6],
      [86, 22],
    ],
  }),
)

// `chimney` is set by whoever covers the pipe on the crest.
const underTheHill = [
  at(126, 24, roundDoor({ id: 'round-door', when: fromInside('door', ['chimney', 'kept']) })),
  at(139, 28, hatch({ id: 'hatch', wide: 2, when: boltedBelow('hatch') })),
]

// The great square. Until the hill is solved it takes her for a ride that ends where it began: east through
// the hill, and in again from the west.
const great = at(
  33,
  35,
  big({
    art: 'samehill',
    round: {
      until: ['kept'],
      to: [
        [x(33.5), y(27)],
        [x(60), y(16)],
        [x(118), y(23)],
        [x(160), y(23)],
        [x(196), y(12)],
        [x(196), y(2)],
        [x(4), y(2)],
        [x(4), y(12)],
        [x(26), y(27)],
      ],
    },
  }),
)

export const passages = [line, underTheHill, great].flat(2)
