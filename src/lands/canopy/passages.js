import { landNamed } from '../places.js'
import { at } from '../kit/place.js'
import { campfire } from '../kit/parts/fire/campfire.js'
import { gate } from '../kit/parts/gates/gate.js'
import { ropeway } from '../kit/parts/rides/index.js'
import { flagpole } from '../kit/parts/travel/index.js'
import { bracket } from './parts/bracket.js'
import { coil, cord } from './parts/coil.js'
import { hoist } from './parts/hoist.js'
import { lattice, tread } from './parts/holds.js'

// How one gets about here, and out. Everything stands by the squares of the land.

const fires = [
  at(183, 54, campfire({ n: 1 })),
  at(98, 35, campfire({ n: 2 })),
  at(10, 4, campfire({ n: 3 })),
]

const rides = [
  // Up from Pine Crown through two flaps in the limb.
  at(172, 54, hoist({ id: 'hoist', dx: -8, from: { trail: 'Pine Crown', x: -1980 }, to: [{ x: -1900, y: -500 }, { x: -1808, y: -716 }], far: true })), // prettier-ignore
  // Out over the coarse country in the west. There has to be a jetty to arrive at.
  at(0, 4, ropeway({ id: 'ropeway', to: [{ x: -5872, y: -1190 }, { x: -5992, y: -1084 }], into: 'thumbnail', when: landNamed('thumbnail').built ? undefined : 'jetty' })), // prettier-ignore
  at(0, 4, lattice({ id: 'station-gate', tall: 5, dx: -6 })),
  at(116, 11, flagpole({ stop: 'canopy', set: [-2, 0], tall: 7, side: -1 })),
]

const ropes = [
  // Ash's rope, once somebody has kicked it down from above.
  at(168, 35, coil({ id: 'coil', long: 18, sets: 'rope' })),
  // Old Hollow goes on in the marsh, and so does its rope.
  at(52, 79, cord({ id: 'marsh-rope', long: 6 })),
  at(17, 36, tread({ id: 'tread', era: 'now' })),
  at(17, 5, tread({ id: 'top-tread', era: 'now' })),
]

// Along the outside of Old Hollow, from the needles to the Street.
const brackets = [71, 62, 53, 44].map((row, n) =>
  at(42, row, bracket({ id: 'bracket-' + (n + 1), dx: 8 })),
)

// The Wind Door. It wants wind; what lets the wind through is puzzle 8.
const doors = [
  at(15, 28, gate({ id: 'wind-door', era: 'now', when: 'curtain', tall: 4, style: 'wood' })),
]

export const passages = [fires, rides, ropes, brackets, doors].flat(2)
