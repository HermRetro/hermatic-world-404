import { at } from '../kit/place.js'
import { source } from '../sound/source.js'
import { campfire } from '../kit/parts/fire/campfire.js'
import { boiler } from './parts/boiler.js'
import {
  freight,
  kettle,
  mending,
  oils,
  sheeted,
  spareHands,
  toolBoard,
  trunks,
} from './look/furnish.js'
import { dial } from './parts/dial.js'
import { drowned } from './parts/drowned.js'
import { forty } from './parts/forty.js'
import { hanging } from './parts/hangings.js'
import { piles, stays } from './parts/holds.js'
import { keys } from './parts/keys.js'
import { lamp } from './parts/lamp.js'
import { orrery } from './parts/orrery.js'
import { shade } from './parts/shade.js'
import { sweptFloor } from './parts/swept.js'
import { tinCopy } from './parts/tincopy.js'

// Fires, and the lamps by which every room can be read. No two that one sees together are alike.
const hang = (look, col, row, cord, more) => at(col, row, lamp({ look, cord, ...more }))

export const furniture = [
  at(30, 36, campfire({ n: 1 })),
  at(72, 71, campfire({ n: 2 })),
  at(162, 31, campfire({ n: 3 })),

  // The dial from behind, and the bear that ought to be warm.
  dial({ id: 'dial', x: 8240, y: 84, era: 'now' }),
  shade({ id: 'shade', x: 8240, y: 84, era: 'now' }),
  at(14, 73, boiler({ id: 'boiler', dx: -8 })),

  // Mott's clocks, and the weights of the great one.
  at(51, 70, forty({ id: 'forty' })),
  at(13, 93, hanging({ dx: 8, dy: -14 })),
  at(20, 93, hanging({ dx: 8, dy: -14, first: 1 })),

  // The last two straddle the submerged clock and carry the end of the pier.
  piles(94, 42, 48, 54, 60, 65, 71),
  stays(31, 62, 70),
  stays(24, 180),
  // The low way from the Case to the barrel.
  at(149, 72, keys({ wide: 8 })),
  at(158, 72, keys({ wide: 7 })),

  // The sky, as they had it here, and the wall on which every tool has its place.
  at(61, 25, orrery({ id: 'orrery', dx: 38 })),
  at(61, 25, source({ free: true, sound: 'gears', every: 4, range: 320, volume: 0.5 })),
  at(64, 34, toolBoard()),
  // The attic: what is not needed until next year.
  at(188, 17, trunks({ dx: -16 })),
  at(196, 17, sheeted()),
  // At Mott's.
  at(33, 73, spareHands()),
  at(
    37,
    93,
    kettle({ id: 'kettle' }),
    source({ sound: 'kettle', every: 9, range: 420 }),
    source({ sound: 'steam', every: 6.5, range: 200, volume: 0.5 }),
  ),
  // The wall of clocks is heard before it is seen, and never quite together.
  at(47, 70, source({ free: true, sound: 'tick', every: 1, range: 330, volume: 0.6 })),
  at(56, 70, source({ free: true, sound: 'tock', every: 1.04, range: 330, volume: 0.5 })),
  // Under the pendulum, and the woman in her case above the comb.
  at(120, 75, sweptFloor({ dx: -8 })),
  at(194, 71, tinCopy({ id: 'tincopy', dy: 2 })),
  // The channel under the wheels has kept some as well.
  at(46, 97, drowned('round')),
  at(52, 97, drowned('small')),
  at(59, 97, drowned('case')),
  at(66, 97, drowned('round', { dx: 6 })),
  at(73, 97, drowned('small')),
  // The long level way: somebody was going to send this on, and somebody mends on it.
  at(110, 93, freight()),
  at(136, 93, mending()),
  at(119, 90, oils()),

  // The Turntable and the wheels beside it have what the line left over.
  hang('signal', 13, 31, 12),
  hang('dead', 31, 31, 14),
  hang('signal', 37, 32, 14),
  hang('tin', 47, 25, 90),
  hang('bell', 75, 24, 40),
  // Underneath, the corridors of the Parlour.
  hang('gas', 41, 45, 46),
  hang('cage', 73, 48, 14),
  // Mott's bench has a good one. The one beside it has been taken along by somebody.
  hang('tin', 48, 63, 78, { radius: 150 }),
  hang('gone', 63, 65, 40),
  hang('cage', 35, 65, 60),
  hang('bent', 7, 63, 60),
  // The weights hang in the dark; there is one lamp for the moles, and one at the shaft.
  hang('signal', 11, 82, 110),
  hang('cage', 33, 85, 60, { dx: 24 }),
  // Lamps far apart along the lowest floor.
  hang('jars', 50, 80, 110),
  hang('bent', 66, 78, 150),
  hang('tin', 107, 85, 60),
  hang('tin', 128, 85, 90, { radius: 140 }),
  // Behind the clock they do not beat. One has stopped in the middle of swinging, one in the middle of falling.
  hang('tin', 147, 84, 74, { still: true, lean: 26 }),
  hang('fell', 203, 88, 26, { still: true }),
  hang('candle', 214, 85, 50, { still: true }),
  // Right of the Case.
  hang('cage', 143, 72, 14),
  hang('roll', 154, 72, 14),
  hang('gas', 156, 47, 30),
  hang('gas', 168, 48, 24),
  hang('bell', 193, 46, 34),
  hang('tin', 163, 65, 30),
  hang('roll', 187, 60, 74),
  hang('jars', 195, 59, 40),
  // The shop: over the door, over the counter and at the far end.
  hang('balloon', 163, 24, 60),
  hang('tin', 169, 23, 24),
  hang('house', 177, 25, 20),
  // Under the plate of hours, whose numerals it lights.
  hang('roll', 182, 31, 31),
  hang('balloon', 187, 31, 14, { radius: 90 }),
]
