import { find } from '../kit/parts/finds/find.js'
import { note } from '../kit/parts/notes/note.js'
import { sign } from '../kit/parts/notes/sign.js'
import { square } from '../kit/parts/squares/square.js'
import { drawn } from '../kit/text/pages.js'
import { at } from '../kit/place.js'
import drawings from './drawings.js'
import { boot } from './life/boot.js'
import { highChannel } from './life/crane.js'
import { tinDuck } from './life/duck.js'
import { fifthGhost, rideCount } from './life/fifthghost.js'
import { dancers, draughts } from './life/hares.js'
import { fogFair } from './life/fogfair.js'
import { boatLabel, heronPicture } from './life/heronpicture.js'
import { lampGuest } from './life/lampguest.js'
import { lily } from './life/lily.js'
import { freeHook, lookers } from './life/lookers.js'
import { molehill } from './life/molehill.js'
import { millMouse } from './life/mouse.js'
import { onlyIf } from './life/onlyif.js'
import { patches } from './life/patches.js'
import { swallowed } from './life/swallowed.js'
import { eastTrifles } from './life/trifles/east.js'
import { houseTrifles } from './life/trifles/house.js'
import { lakeTrifles } from './life/trifles/lake.js'
import { quietTrifles } from './life/trifles/quiet.js'
import { westTrifles } from './life/trifles/west.js'
import { papers, signs } from './texts.js'

// What there is to find where AGREED.md says it lies, and the secrets of the marsh with what lives round them.
// `square:marsh-2` lies with the boat that goes there, `square:marsh-3` in the nest, `sky:rain` below the drain.
const { receipt } = drawn(papers, drawings)

const loose = [
  at(348, 27, square({ art: 'marsh-1', roam: 0 })),
  at(177, 13, square({ art: 'marsh-4', roam: 0 })),
  at(284, 14, note({ id: 'page:nell-7', lies: 'crack', dx: 35 })),
  at(70, 14, note({ id: 'page:kit-2', lies: 'leaning' })),
  at(98, 16, note({ id: 'page:visitors-1', lies: 'flat', page: 'house', dx: 14, dy: -12, free: true })),
  at(161, 53, tinDuck),
]

const secrets = [
  at(349, 27, { ...draughts, dx: 4 }),
  at(336, 27, dancers),
  at(281, 27, lily({ to: 15 })),
  at(294, 52, boot({ way: [[297, 53], [303, 53], [308, 51], [313, 50], [331, 50]] })), // prettier-ignore
  at(268, 13, heronPicture),
  at(271, 14, { ...boatLabel, dx: 9, free: true }),
  at(8, 23, lampGuest),
  at(132, 55, fifthGhost),
  rideCount,
  at(255, 47, lookers({ beds: [[246, 0], [249, 1], [251, 2], [254, 0], [257, 1], [260, 2]] })), // prettier-ignore
  at(262, 47, freeHook),
  at(191, 20, fogFair),
  highChannel,
]

// Once the lamps of the fair burn again the stalls pay out, once each, and the moles have been for the takings.
const open = (w, it) => w.on(it.land, 'fair') && !w.on(it.land, 'low')
const prize = (id, look) => onlyIf(open, find({ id, look, way: 'take' }))
const prizes = [
  at(166, 56, prize('hoopla-prize', 'thimble')),
  at(158, 45, prize('gallery-prize', 'marble')),
  at(193, 56, prize('drum-prize', 'spoon')),
  at(218, 53, molehill({ when: 'fair', dx: -4 })),
  at(220, 53, note({ id: 'receipt', leaves: receipt, look: 'torn', lies: 'leaning', when: 'fair' })),
]

const boards = [
  at(339, 27, sign({ id: 'road-sign', text: signs.road, points: -1, up: 46 })),
  // On the front of the mill, clear of the mouth the moles come out of.
  at(
    264,
    27,
    sign({ id: 'yard-sign', text: signs.yard, look: 'panel', stuff: 'wood', up: 78, font: 'small' }),
  ),
  at(249, 33, sign({ id: 'well-sign', text: signs.well, look: 'panel', up: 4, font: 'small' })),
  at(86, 46, sign({ id: 'cloakroom-sign', text: signs.cloakroom, look: 'panel', up: 78 })),
  at(216, 45, sign({ id: 'cabin-sign', text: signs.ticketCabin, up: 9, dx: 8, free: true })),
]

export const finds = [
  loose,
  patches,
  secrets,
  prizes,
  boards,
  at(262, 20, millMouse({ other: 60 })),
  swallowed,
  westTrifles,
  houseTrifles,
  lakeTrifles,
  eastTrifles,
  quietTrifles,
]
