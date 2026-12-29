import { at } from '../kit/place.js'
import { campfire } from '../kit/parts/fire/campfire.js'
import { door } from '../kit/parts/gates/door.js'
import { hatch } from '../kit/parts/gates/hatch.js'
import { weatherDoor } from '../kit/parts/gates/weatherdoor.js'
import { bucket, slide } from '../kit/parts/rides/index.js'
import { flagpole, platform } from '../kit/parts/travel/index.js'
import { fromBelow } from './parts/frombelow.js'

const fires = [
  at(57, 43, campfire({ n: 1 })),
  at(92, 87, campfire({ n: 2 })),
  at(160, 42, campfire({ n: 3 })),
]

const stops = [
  at(73, 11, flagpole({ stop: 'edge', set: [-3, 0], tall: 7 })),
  at(99, 87, platform({ stop: 'edge', when: 'sleeper/stops' })),
]

// Lids that somebody opens once and for good.
const lids = [
  // PULL, it says on it. From below it says something else.
  at(41, 34, hatch({ id: 'hatch', wide: 2, when: fromBelow('hatch') })),
  // Whoever has played all the keys opens this one from above, see puzzles/keys.js.
  at(45, 73, hatch({ id: 'keys-lid', wide: 3, style: 'stone', when: fromBelow('keys') })),
  at(60, 12, weatherDoor({ id: 'star-door', sky: 'stars', lies: true, sets: 'star', also: 'star' })),
]

// The way out of the Lodger's room, should his roof have gone home without her.
const crawl = at(31, 45, door({ id: 'lodger-door', side: 'left', tall: 3 }))

const rides = [
  // Ori's basket: the Shelf, the porch, his terrace.
  at(81, 87, bucket({ id: 'basket', to: [0, -38], halfway: [0, -32] })),
  // Behind the letterbox, once its wedge is out. It lies on the face of the rock.
  at(117, 82, slide({ id: 'chute', when: 'chute', concealed: true, to: [[-8, 6]], bore: false })),
]

export const passages = [fires, stops, lids, crawl, rides]
