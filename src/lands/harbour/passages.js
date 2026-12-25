import { at } from '../kit/place.js'
import { campfire } from '../kit/parts/fire/campfire.js'
import { door } from '../kit/parts/gates/door.js'
import { gate } from '../kit/parts/gates/gate.js'
import { hatch } from '../kit/parts/gates/hatch.js'
import { lift } from '../kit/parts/movers/lift.js'
import { balloon, paddles, slide, zip } from '../kit/parts/rides/index.js'
import { valve } from '../kit/parts/switches/valve.js'
import { flagpole, platform } from '../kit/parts/travel/index.js'
import { cable } from './parts/cable.js'
import { net } from './parts/net.js'

const fires = [
  at(52, 55, campfire({ n: 1 })),
  at(167, 39, campfire({ n: 2 })),
  at(222, 51, campfire({ n: 3 })),
]

// How one comes here and goes on: the basket from the Bell Tower, the bare pole, the coach.
const arrivals = [
  at(
    65,
    55,
    balloon({
      id: 'basket',
      from: { trail: 'Bell Tower', x: 2805 },
      to: [
        { x: 2820, y: -640 },
        { x: 2888, y: -1020 },
      ],
    }),
  ),
  at(58, 55, flagpole({ stop: 'harbour', set: [3, 0], tall: 10 })),
  at(274, 32, platform({ stop: 'harbour', side: -1 })),
]

// What stands between the west and the nothing beyond it, and the door in the arch.
const west = [
  at(39, 36, door({ id: 'arch', side: 'left' })),
  // At the end of the low way where there is room to stand up.
  at(82, 55, door({ id: 'boards', side: 'right', tall: 2 })),
]

// Over the gulf. The rope's hook hangs at Bram's end until somebody brings it.
const gulf = [
  at(103, 30, cable({ id: 'cable', era: 'now', long: 55 })),
  at(112, 17, zip({ id: 'zip', to: [37, 4], far: true, sets: 'zip' })),
  at(161, 71, paddles({ id: 'pails', to: [0, -26] })),
]

const nets = [
  at(58, 65, net({ id: 'baynet', era: 'now', long: 9, sag: 1.4, power: 3, held: [0, 9.7] })),
  at(107, 72, net({ id: 'westnet', era: 'now', long: 19, rise: -1, sag: 2.6, hole: [5, 8] })),
  at(137, 71, net({ id: 'eastnet', era: 'now', long: 19, sag: 3 })),
]

// Four lids: over the Bilge, over the room of the bell, the one in the head of the needle, and the one in the floor
// of the dock. As long as the ship lies on that one nobody falls past her on the old page and is shut in below.
const lids = [
  at(178, 40, hatch({ id: 'cargo', wide: 3, when: 'hatch' })),
  at(130, 56, hatch({ id: 'bell-lid', wide: 2, when: 'bellrock' })),
  at(205, 12, hatch({ id: 'lid', wide: 2, when: 'lid', style: 'iron' })),
  at(257, 59, hatch({ id: 'dock-lid', wide: 3, when: 'ship' })),
]

const east = [
  at(196, 39, valve({ sets: 'loading', keep: true, turns: 2 })),
  at(199, 39, gate({ id: 'loading-door', when: 'loading', tall: 4 })),
  // Both shutters hang where there is room to stand up on their own side: nobody opens a door on her knees.
  at(171, 55, door({ id: 'shutter-west', side: 'right', tall: 2 })),
  // Whoever comes down the chute must get on, so this one is barred on the side of the Quay.
  at(198, 55, door({ id: 'shutter-east', side: 'right', tall: 2 })),
  at(
    206,
    37,
    slide({
      id: 'chute',
      to: [
        [0, 5],
        [-2, 12],
        [0, 18],
      ],
    }),
  ),
  at(216, 36, lift({ id: 'crane', wide: 3, path: [[0, 16]], wait: 4, when: 'home:harbour-2' })),
]

export const passages = [fires, arrivals, west, gulf, nets, lids, east].flat(2)
