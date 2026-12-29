import { at } from '../kit/place.js'
import { campfire } from '../kit/parts/fire/campfire.js'
import { door } from '../kit/parts/gates/door.js'
import { hatch } from '../kit/parts/gates/hatch.js'
import { weatherDoor } from '../kit/parts/gates/weatherdoor.js'
import { lift } from '../kit/parts/movers/lift.js'
import { bucket, slide, zip } from '../kit/parts/rides/index.js'
import { lever } from '../kit/parts/switches/lever.js'
import { flagpole, moleStop } from '../kit/parts/travel/index.js'
import { bench } from './parts/bench.js'
import { fromBelow } from './parts/frombelow.js'

const fires = [
  at(250, 27, campfire({ n: 1 })),
  at(122, 27, campfire({ n: 2 })),
  at(60, 27, campfire({ n: 3 })),
]

const stops = [
  at(254, 27, moleStop({ stop: 'marsh' })),
  at(242, 24, flagpole({ stop: 'marsh', set: [4, 0], tall: 10 })),
]

// Two lids over open shafts. Once she has been through they never shut again.
const lids = [
  at(336, 28, weatherDoor({ id: 'turf', sky: 'fog', lies: true, sets: 'lid', also: 'lid' })),
  at(285, 28, weatherDoor({ id: 'drain', sky: 'rain', lies: true, sets: 'drain', also: 'drain' })),
]

// The well: whoever climbs up its rope pushes the lid open.
const well = at(248, 28, { ...hatch({ id: 'well', wide: 2, when: fromBelow('well') }), sets: 'well' })

// The sack hoist of the mill, once its trapdoor is unbolted from above; and the way out of its window.
const mill = [
  at(268, 21, hatch({ id: 'trapdoor', wide: 3, when: 'hoist' })),
  at(272, 20, lever({ id: 'bolt', sets: 'hoist', keep: true, style: 'wood' })),
  at(268, 27, bucket({ id: 'hoist', concealed:true, to: [0, -7], when: 'hoist' })),
  at(
    261,
    13,
    slide({
      id: 'mill-slide',
      // It runs out of a window, and nothing has to be dug for it.
      bore: () => false,
      trestles: 190,
      to: [
        [-9, 7, 5],
        [-25, 17],
      ],
    }),
  ),
]

// The lift of the ghost train and the boards over it wait for a light in the lamp beside it.
const train = [
  at(139, 28, hatch({ id: 'lift-lid', wide: 3, when: 'train' })),
  at(139, 56, lift({ id: 'train-lift', path: [[0, -28]], when: 'train', wait: 4 })),
]

// Both crawls open from the west only, and then for good. Before each there is room to stand: low on her
// knees she only knocks.
const crawls = [
  at(104, 46, door({ id: 'panel', side: 'left', tall: 2 })),
  at(333, 49, door({ id: 'plug', side: 'left', style: 'stone', tall: 2 })),
]

// Up into the ticket cabin from the dry bed of the lake.
const cabin = at(216, 57, { ...bench, dx: 8 })

// The rope from the attic hangs there as long as the house does. It runs out of a hatch in the wall, through
// nothing that would have to be dug.
const attic = at(107, 13, zip({ id: 'attic-rope', page: 'house', bore: () => false, to: [14, 14] }))

export const passages = [fires, stops, lids, well, mill, train, crawls, cabin, attic].flat(2)
