import { at } from '../../kit/place.js'
import { chair } from '../../kit/parts/loads/chair.js'
import { cellarman } from '../parts/guests.js'
import { hers } from '../parts/hers.js'
import { rack, shelfHigh } from '../parts/rack.js'
import { bottles, doorLatch, roundWindow, wineDoor } from '../parts/winedoor.js'

// Eight seconds before. A chair stands alone before a painting of six; at the table are five and a worn place. Carried
// there it stays, and whoever sits on it goes past the beginning, to where a door without a handle is still open.
// The worn place itself and those at the table belong to the supper, see tower/supper.js.
export const eightBefore = [
  at(146, 65, hers({ ...chair({ left: true }), id: 'chair' })),
  { ...cellarman(), y: 0 },

  // The wine room.
  at(21, 73, doorLatch()),
  at(24, 73, { ...wineDoor(), dx: -4 }),
  at(15, 73, rack()),
  Array.from({ length: 8 }, (_, n) => at(11 + n, 73, { ...bottles(n), dy: -shelfHigh, dx: 4 })),
  at(15, 71, roundWindow()),
]
