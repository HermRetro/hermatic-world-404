import { at } from '../kit/place.js'
import { campfire } from '../kit/parts/fire/campfire.js'
import { boiler } from './parts/boiler.js'
import { dial } from './parts/dial.js'
import { lamp } from './parts/lamp.js'

// Fires, and the lamps by which every room can be read. All of them keep the beat.
const hang = (col, row, cord, more) => at(col, row, lamp({ cord, ...more }))

export const furniture = [
  at(30, 36, campfire({ n: 1 })),
  at(72, 71, campfire({ n: 2 })),
  at(162, 31, campfire({ n: 3 })),

  // The dial from behind, and the bear that ought to be warm.
  dial({ id: 'dial', x: 8240, y: 84 }),
  at(14, 73, boiler({ id: 'boiler', dx: -8 })),

  // The Turntable and the wheels beside it.
  hang(9, 30, 24),
  hang(18, 26, 26),
  hang(37, 32, 14),
  hang(47, 25, 90),
  hang(63, 20, 60),
  hang(75, 24, 40),
  // Underneath, the corridors of the Parlour.
  hang(43, 46, 34),
  hang(73, 48, 14),
  // Mott's bench has two.
  hang(48, 63, 78, { radius: 150 }),
  hang(63, 65, 40),
  hang(35, 65, 60),
  hang(7, 63, 60),
  // The weights hang in the dark; there is one lamp for the moles, and one at the shaft.
  hang(11, 82, 110),
  hang(33, 85, 60, { dx: 24 }),
  // Lamps far apart along the lowest floor.
  hang(50, 80, 110),
  hang(66, 78, 150),
  hang(107, 85, 60),
  hang(128, 85, 90, { radius: 140 }),
  hang(155, 79, 160, { radius: 140 }),
  hang(198, 80, 170, { radius: 140 }),
  hang(214, 86, 50),
  // Right of the Case.
  hang(147, 72, 14),
  hang(156, 47, 30),
  hang(168, 48, 24),
  hang(193, 46, 34),
  hang(166, 67, 60),
  hang(181, 60, 14),
  hang(195, 59, 40),
  // The shop: over the door, over the counter and at the far end.
  hang(163, 24, 60),
  hang(169, 23, 24),
  hang(177, 25, 20),
  hang(182, 31, 20),
  hang(192, 23, 120),
]
