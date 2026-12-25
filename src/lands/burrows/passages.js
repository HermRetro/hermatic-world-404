import { at } from '../kit/place.js'
import { bucket } from '../kit/parts/rides/bucket.js'
import { slide } from '../kit/parts/rides/slide.js'
import { hatch } from '../kit/parts/gates/hatch.js'
import { gate } from '../kit/parts/gates/gate.js'
import { crumble } from '../kit/parts/movers/crumble.js'
import { basin } from '../kit/parts/currents/basin.js'
import { moleStop } from '../kit/parts/travel/molestop.js'
import { flagpole } from '../kit/parts/travel/flagpole.js'
import { landNamed } from '../places.js'
import { bolt } from './parts/bolt.js'
import { knuckle } from './parts/knuckle.js'
import { letdown } from './parts/letdown.js'
import { mouth } from './parts/mouth.js'
import { stay } from './parts/stay.js'
import { stopper } from './parts/stopper.js'
import { swell } from './parts/moss.js'

// How one gets about here: lifts, ropes, flaps, roots, and whatever keeps a way shut until somebody has
// opened it. Everything stands by the squares of the land.

const x = (col) => -3280 + 16 * col + 8
const y = (floor) => 644 + 16 * floor

// The boards of the drop give way only once there is something under them to fall into.
const below = landNamed('overflow').built

const lifts = [
  at(127, 14, bucket({ from: { trail: 'Root Hollow', x: -1240 }, to: { x: x(127), y: y(15) } })),
  // Four lumps of earth in the other one, and hers goes up.
  at(137, 35, bucket({ to: [0, -8], side: -1, when: 'earth' })),
  at(124, 35, moleStop({ stop: 'burrows', side: 1 })),
  // The balloon does not fit down the shaft, its basket does.
  at(21, 14, flagpole({ stop: 'burrows', set: [-5, 0], rope: true, tall: 8 })),
  at(16, 14, letdown({ long: 15, short: 9, sets: 'rope' })),
]

const flaps = [
  at(146, 15, hatch({ when: 'hatch' })),
  at(146, 17, bolt({ sets: 'hatch' })),
  at(154, 36, hatch({ when: 'flap' })),
  at(154, 38, bolt({ sets: 'flap' })),
  at(52, 76, hatch({ when: 'bell' })),
  at(52, 78, bolt({ sets: 'bell' })),
  at(122, 65, hatch({ when: 'pantry', style: 'wood' })),
]

// The large roots. Two of them run under everything, from his pillow to the beds.
const roots = [
  at(151, 11, mouth({ to: [[0, -2, 2], [-10, -2.6], [-22, -3.6], [-30, -5, 2], [-30, -2]] })), // prettier-ignore
  at(
    74,
    14,
    mouth({
      to: [
        [0, -2, 1],
        [-28, -1.8, 1],
        [-28, -5],
      ],
    }),
  ), // prettier-ignore
  at(125, 91, mouth({ to: [[0, -4, 2], [-7, -9, 3], [-7, -31, 3], [-2, -33, 1], [-2, -36]] })), // prettier-ignore
  at(3, 92, mouth({ to: [[0, 6, 3], [114, 6, 3], [114, -21]] })), // prettier-ignore
  at(95, 69, mouth({ to: [[0, 11, 3], [-78, 11, 3], [-78, 23]], when: 'sneeze', corked: 0 })), // prettier-ignore
  // He lies on this one until he turns over.
  at(74, 69, mouth({ to: [[0, 9, 3], [-70, 9, 3], [-70, 6]], when: 'giant' })), // prettier-ignore
]

const shut = [
  // The stout rabbit has got stuck here.
  at(38, 14, stopper({ when: 'stout', wide: 2, tall: 2, look: 'fur' })),
  at(4, 14, stopper({ when: 'fogdoor', look: 'stone' })),
  at(4, 31, stopper({ when: 'sock', look: 'boards' })),
  at(34, 45, gate({ when: 'bar', style: 'wood' })),
  at(9, 47, stopper({ when: 'six', tall: 3, look: 'cloth' })),
  at(4, 51, stopper({ when: 'twelve', tall: 3, look: 'cloth' })),
  at(30, 68, gate({ when: 'archive', style: 'stone' })),
  at(54, 67, gate({ when: 'kitchen', tall: 5, style: 'wood' })),
  at(121, 48, stopper({ when: 'moths', tall: 2 })),
  at(159, 91, stopper({ when: 'giant', look: 'stone' })),
]

const ground = [
  at(148, 14, knuckle({ era: 'now' })),
  at(138, 92, crumble({ wide: 6, after: below ? 0.6 : Infinity, back: 6, style: 'wood' })),
  at(65, 78, basin({ w: 12, h: 7, when: 'waterworks/main', low: 3 })),
  at(95, 71, swell({ wide: 19, rise: 1, era: 'now' })),
  at(64, 90, swell({ wide: 15, rise: 3, era: 'now' })),
  at(39, 88, swell({ wide: 11, rise: 1, when: '!giant', era: 'now' })),
]

const held = [
  at(99, 14, stay({ look: 'root', tall: 12, era: 'now' })),
  at(106, 14, stay({ look: 'root', tall: 11, era: 'now' })),
  at(57, 43, stay({ tall: 13 })),
  at(60, 43, stay({ tall: 14 })),
  at(80, 55, stay({ look: 'pillar', tall: 36, era: 'then' })),
  at(13, 53, stay({ look: 'post', tall: 5 })),
  at(24, 53, stay({ look: 'post', tall: 5 })),
]

export const passages = [lifts, flaps, roots, shut, ground, held]

/** The way behind the white door is there only once the door is. */
export function whiteDoor(land, w) {
  if (land.state.chute || !w.on(land, 'whitedoor')) return
  land.state.chute = w.add(land, {
    ...slide({ to: [[1, 4], [4, 16]], back: true }), // prettier-ignore
    x: x(17),
    y: y(54),
  })
}
