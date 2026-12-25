import { landNamed } from '../places.js'
import { at } from '../kit/place.js'
import { door } from '../kit/parts/gates/door.js'
import { gate } from '../kit/parts/gates/gate.js'
import { hatch } from '../kit/parts/gates/hatch.js'
import { lift } from '../kit/parts/movers/lift.js'
import { lever } from '../kit/parts/switches/lever.js'
import { moleStop } from '../kit/parts/travel/molestop.js'
import { bookLift } from './parts/booklift.js'
import { eyelid } from './parts/eyelid.js'
import { flue } from './parts/flue.js'
import { letdown } from './parts/letdown.js'
import { lid } from './parts/lid.js'
import { slab } from './parts/slab.js'

// Every way in and out, and whatever opens or shuts a way inside the land. World pixels are those of AGREED.md.

const under = landNamed('undercroft').bottom

const elsewhere = [
  // Under the grotto of the old road: in by the chimney of Number 3.
  at(
    106,
    15,
    flue({
      id: 'chimney',
      from: { trail: 'Mirror Grotto', x: 4015 },
      to: [
        { x: 4100, y: 900, bend: 40 },
        { x: 4184, y: 1000, bend: 30 },
        { x: 4184, y: 1220 },
      ],
      back: true,
    }),
  ),
  // From below it always comes; from above only once something heavy enough was in it.
  at(
    91,
    95,
    bookLift({
      id: 'book-lift',
      dx: 8,
      to: { x: 3952, y: 3172 },
      into: 'seam',
      sets: 'lift',
      when: (w) => w.on(null, 'undercroft/lift') || w.hero.y > under,
    }),
  ),
  at(78, 55, moleStop({ stop: 'undercroft', side: -1 })),
]

const lids = [
  at(6, 36, lid({ sets: 'grate', wide: 1, word: 'Lift', below: true, style: 'iron' })),
  at(89, 22, lid({ sets: 'front-door', wide: 3, below: true })),
  // Only somebody in the kitchen gets at its bolt; then the cloth hangs there for good.
  at(109, 50, lid({ sets: 'back-door' })),
  at(109, 53, letdown({ id: 'cloth', long: 4, over: 32, dx: 8, when: 'back-door' })),
  at(139, 76, lid({ sets: 'trapdoor', wide: 1, below: true })),
]

const lifts = [
  // Letters between the counter and the lane. At the bottom it is a step in everybody's way.
  at(101, 36, lift({ id: 'mail-lift', path: [[0, 19]] })),
  // One lever at each end, and a lid over it that gives way the first time it comes up.
  at(147, 96, lift({ id: 'hoist', path: [[0, -40]], when: 'hoist', speed: 110, style: 'iron' })),
  at(145, 95, lever({ sets: 'hoist' })),
  at(149, 55, lever({ sets: 'hoist' })),
  at(147, 56, hatch({ id: 'hoist-lid', wide: 3, when: (w, it) => raised(w, it) })),
]

// Once somebody has set the hoist going its lid stays open.
function raised(w, it) {
  if (w.on(it.land, 'hoist') && !w.on(it.land, 'hoist-lid')) w.set(it.land, 'hoist-lid', true, true)
  return w.on(it.land, 'hoist-lid')
}

// What a puzzle or a loose square opens. The signals are set where those are built.
const later = [
  at(117, 10, slab({ id: 'slab', when: 'four' })),
  at(44, 53, letdown({ id: 'street-rope', long: 16, when: 'home:undercroft-2' })),
  at(60, 47, letdown({ id: 'island-rope', long: 12, when: 'island' })),
  at(150, 33, hatch({ id: 'stage-trap', when: 'stage' })),
  at(53, 94, eyelid({ id: 'eyelid', when: 'statue' })),
  at(111, 90, gate({ id: 'shelf', when: 'home:seam-2', style: 'wood' })),
]

const doors = [
  at(110, 9, door({ id: 'shutter', side: 'right', tall: 4 })),
  at(92, 65, door({ id: 'wardrobe', side: 'right' })),
]

export const passages = [elsewhere, lids, lifts, doors, later]
