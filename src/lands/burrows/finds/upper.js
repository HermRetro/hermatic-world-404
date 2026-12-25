import { at } from '../../kit/place.js'
import * as life from '../../kit/parts/creatures/index.js'
import { skySquare } from '../../kit/parts/finds/skysquare.js'
import { chair } from '../../kit/parts/loads/chair.js'
import { square } from '../../kit/parts/squares/square.js'
import { fog, fogKettle, minder } from '../parts/fogroom.js'
import { matchbox } from '../parts/matchbox.js'
import { perch } from '../parts/perch.js'
import { ropeBell } from '../parts/ropebell.js'
import { shelfMole } from '../parts/shelfmole.js'
import { people } from '../texts.js'

// What there is to find right under the grass: beside the lift, over the beams, and behind the round stone.
const x = (col) => -3280 + 16 * col + 8
const y = (floor) => 644 + 16 * floor
const named = (it, name) => it.land.things.find((one) => one.name === name)

/** The square lives among the bats and trusts nobody while they are at home. */
const batsGone = (w, it) => {
  const bats = named(it, 'bats')
  return !bats || bats.side === 1 || bats.mood === 'fly'
}

const moleEnd = [
  // Secret 7, half way down the shaft.
  at(129, 2, matchbox({ id: 'matchbox' })),
  // Secret 24. They dig everywhere.
  at(124, 9, shelfMole({ id: 'molehill', says: people.shelfMole.first, way: 1, dx: 4 })),
]

const rafters = [
  // Secret 3. Over the bell they sleep, and when it rings they leave through the crack of the perch.
  at(103, 7, ropeBell({ id: 'bell-rope', wakes: 'bats', shows: 'burrows-3', cord: 80 })),
  at(103, 3, life.bats({ id: 'bats', count: 11, over: [x(88) - x(103), 3 * 16], shy: 40, time: 2 })),
  at(105, 8, square({ art: 'burrows-3', roam: 8, trust: batsGone })),
  // Secret 6, inside the crown of the great root: the bridge, the bed in the nook, the ridge.
  at(
    87,
    8,
    perch({
      id: 'perch',
      views: [
        { x: x(62), y: y(29) },
        { x: x(44), y: y(36) },
        { x: x(104), y: y(50) },
      ],
    }),
  ),
]

const hare = [
  // Secret 13. It is all drunk up at the foot of the stone, where nobody has ever looked for a kettle.
  at(4, 14, fog({ id: 'fog', sets: 'fogdoor', shaft: x(16) })),
  at(1, 14, fogKettle({ dx: 6 })),
  at(2, 14, { ...chair(), id: 'minders-chair', dx: -4 }),
  at(2, 12, minder({ dx: 2 })),
  at(3, 14, skySquare({ sky: 'fog', dx: 8, when: 'fogdoor' })),
]

export const upper = [moleEnd, rafters, hare]
