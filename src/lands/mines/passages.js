import { at } from '../kit/place.js'
import { cart } from '../kit/parts/rides/index.js'
import { gate } from '../kit/parts/gates/gate.js'
import { hatch } from '../kit/parts/gates/hatch.js'
import { moleStop } from '../kit/parts/travel/index.js'
import { cage } from './parts/cage.js'
import { grating } from './parts/grating.js'
import { heart } from './parts/heart.js'
import { leaf } from './parts/leaf.js'
import { loose } from './parts/loose.js'
import { skip } from './parts/skip.js'
import { tower } from './parts/tower.js'
import { winch } from './parts/winch.js'

// Every way in and out, and what closes a way inside the land. World pixels are those of AGREED.md.
// Leaves open by themselves when a middle voice reaches them. All other signals are set by the puzzles.

const rides = [
  // Down from the Crystal Deep.
  at(
    18,
    13,
    cage({ id: 'cage', dx: -8, from: { trail: 'Crystal Deep', x: 5328 }, to: { x: 5328, y: 1508 } }),
  ),
  // Under the bed of the Old One, slanting through the rock to the seam.
  at(
    10,
    73,
    skip({
      id: 'skip',
      dx: -8,
      into: 'seam',
      speed: 1.75,
      to: [
        { x: 5200, y: 2600 },
        { x: 6736, y: 2850 },
        { x: 6736, y: 3000 },
      ],
    }),
  ),
  at(5, 15, moleStop({ stop: 'mines', side: -1 })),
  // The Round: level to the fork at column 128, then down over the fire.
  at(
    102,
    15,
    cart({
      id: 'cart',
      to: [
        [15, 0, 2],
        [25, 5, 2],
        [28, 5.6, 2],
        [37, 19, 3],
        [40, 20],
      ],
      calls: 'bell',
    }),
  ),
]

// Three over the Gap, four in the shaft to the clockwork.
const leaves = [
  at(28, 14, leaf({ id: 'leaf-gap-1' })),
  at(32, 14, leaf({ id: 'leaf-gap-2' })),
  at(36, 14, leaf({ id: 'leaf-gap-3', side: 1 })),
  at(114, 13, leaf({ id: 'leaf-shaft-1', side: 1 })),
  at(110, 10, leaf({ id: 'leaf-shaft-2', side: -1 })),
  at(114, 7, leaf({ id: 'leaf-shaft-3', side: 1 })),
  at(110, 4, leaf({ id: 'leaf-shaft-4', side: -1 })),
]

// They open when the heart has sung, and stay.
const sung = [
  // From the trestle up the hoist into the Lamp Room.
  ...[41, 35, 29, 23].map((row) => at(65, row, leaf({ id: 'leaf-hoist-' + row, side: -1 }))),
  ...[38, 32, 26].map((row) => at(73, row, leaf({ id: 'leaf-hoist-' + row, side: 1 }))),
  at(72, 20, leaf({ id: 'leaf-hoist-20', side: 1, dx: 24 })),
  at(66, 17, leaf({ id: 'leaf-hoist-17', side: -1 })),
  // Over the shoulders of the heart to the east balcony.
  at(96, 41, leaf({ id: 'leaf-heart-41', side: 1 })),
  at(96, 38, leaf({ id: 'leaf-heart-38', side: 1 })),
  at(98, 34, leaf({ id: 'leaf-heart-34', side: 1 })),
  at(100, 30, leaf({ id: 'leaf-heart-30', side: 1 })),
  at(106, 30, leaf({ id: 'leaf-heart-31', side: -1 })),
  at(108, 34, leaf({ id: 'leaf-heart-35', side: -1 })),
  // Down through its root.
  at(104, 47, leaf({ id: 'leaf-root-47', side: 1, buried: true })),
  at(104, 50, leaf({ id: 'leaf-root-50', side: 0 })),
  at(102, 53, leaf({ id: 'leaf-root-53', side: 0 })),
]

const rock = [
  at(91, 17, loose({ id: 'slab', when: 'slab', shakes: true, wide: 6, tall: 2 })),
  at(96, 15, loose({ id: 'rubble', when: 'slab', shakes: true, wide: 2, tall: 7 })),
  at(92, 15, winch({ id: 'winch', dx: -8, when: 'slab', long: 27.6, era: 'now' })),
  at(27, 57, loose({ id: 'plug', when: 'plug', wide: 4, tall: 2 })),
  at(152, 75, loose({ id: 'clean-slab', when: 'cup', wide: 2, tall: 2, clean: true })),
]

const doors = [
  at(12, 29, gate({ id: 'boarded', when: 'tuesday', style: 'wood' })),
  at(40, 55, gate({ id: 'canon-door', when: 'canon', style: 'stone' })),
  at(150, 45, gate({ id: 'grate', when: 'grate', style: 'iron' })),
  at(156, 73, gate({ id: 'ledger-door', when: 'ledger', style: 'stone' })),
  // The bell rope goes through it. It opens with the door below.
  at(157, 36, hatch({ id: 'rope-lid', when: 'ledger', style: 'iron' })),
  at(69, 14, grating({ id: 'grating', when: 'heart' })),
]

export const passages = [
  at(104, 55, heart({ id: 'heart' })),
  at(69, 43, tower({ tall: 25, id: 'hoist' })),
  rides,
  leaves,
  sung,
  rock,
  doors,
]
