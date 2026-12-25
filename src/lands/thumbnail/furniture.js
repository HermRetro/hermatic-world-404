import { at } from '../kit/place.js'
import { campfire } from '../kit/parts/fire/campfire.js'
import { lamp } from '../kit/parts/lamps/lamp.js'
import { skid } from './parts/glass.js'
import { hungLantern } from './parts/lantern-hook.js'
import { pullLamp } from './parts/pull-lamp.js'
import { viewFrame } from './parts/view-frame.js'
import { awning, lastHome } from './parts/stand/awning.js'
import { cairn, easel, freight, mailbox, pegs, trough } from './parts/stand/heights.js'
import { barrow, coats, mothFrames, pasteTable, prop, umbrellas } from './parts/stand/hill.js'
import { kiln } from './parts/stand/kiln.js'
import { kite } from './parts/stand/kite.js'
import { pears, sand, workbench } from './parts/stand/luz.js'
import { swimmer } from './parts/stand/swimmer.js'
import { bridgeBracket, pierPillar, shaftBeams } from './parts/supports.js'

// The lights. Every one of them is also a piece of ground: what they reach is sharp. Their radius is what the
// plan calls reach, divided by one and an eighth.
export const furniture = [
  at(102, 45, shaftBeams),
  at(108, 73, pierPillar),
  at(112, 57, bridgeBracket(-1)),
  at(123, 57, bridgeBracket(1)),

  // On the path between the summit and the pit.
  at(132, 28, viewFrame),

  at(216, 51, campfire({ n: 1 })),
  at(146, 55, campfire({ n: 2 })),
  at(149, 55, kiln({ id: 'kiln', radius: 150 })),

  at(133, 55, pullLamp({ id: 'lamp-c', letter: 'c', radius: 128 })),
  // Moths sit on it.
  at(105, 41, pullLamp({ id: 'lamp-a', letter: 'a', radius: 149, covered: true })),
  at(119, 41, pullLamp({ id: 'lamp-b', radius: 100, netted: true })),
  // It has to reach the ground before the small door as well: on her knees she gets up no step.
  at(183, 51, pullLamp({ id: 'porch-lamp', letter: 'p', radius: 114 })),
  at(131, 73, pullLamp({ id: 'cellar-lamp', letter: 'k', radius: 114 })),
  at(168, 69, pullLamp({ id: 'nook-lamp', letter: 'n', radius: 100 })),
  at(170, 32, pullLamp({ id: 'flock-lamp', letter: 'f', radius: 92, herds: true })),
  // As far as the end of the board, where something lies.
  at(188, 31, pullLamp({ id: 'board-lamp', letter: 'b', radius: 137, herds: true })),
  // The last chamber of the album, and the smallest room: nobody shows what is in there before it opens.
  at(149, 41, lamp({ id: 'album-lamp', look: 'candle', radius: 43 })),
  at(178, 39, lamp({ id: 'small-lamp', look: 'storm', radius: 86, when: 'stamps' })),

  // Out there it is too windy for moths.
  at(198, 50, hungLantern({ id: 'lantern-1', windy: true })),
  at(104, 71, hungLantern({ id: 'lantern-2' })),

  // The glass between lawn and terrace, and that below the summit.
  at(68, 42, skid),

  // What stands about, each room its own.
  at(212, 51, mailbox),
  at(228, 51, freight),
  at(234, 51, pegs),
  at(114, 23, cairn),
  at(122, 26, easel),
  at(180, 31, trough),
  at(181, 51, { ...umbrellas, dx: 6 }),
  at(178, 51, { ...coats, dx: 4 }),
  at(131, 41, pasteTable),
  at(112, 39, { ...mothFrames, free: true }),
  at(80, 61, { ...prop, dx: 8 }),
  at(116, 73, barrow),
  at(130, 55, sand),
  at(141, 55, { ...workbench, dx: 8 }),
  at(140, 49, { ...pears, free: true }),
  at(173, 32, kite),
  at(31, 60, awning),
  at(34, 63, { ...lastHome, dx: 8 }),

  // In the rock under the jetty, and in that under the tunnel.
  at(209, 57, swimmer({ id: 'swimmer', span: 260, rise: 24, tone: '#46573f' })),
  at(76, 68, swimmer({ id: 'swimmer-2', span: 84, rise: 12, tone: '#54465c' })),
]
