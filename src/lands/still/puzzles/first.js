import { at } from '../../kit/place.js'
import { lamp } from '../../kit/parts/lamps/lamp.js'
import { courtesy } from '../parts/courtesy.js'
import { deckchair } from '../parts/deckchair.js'
import { grandfather, missing } from '../parts/grandfather.js'
import { hatch, lodger } from '../parts/hatch.js'
import { lodging } from '../parts/lodging.js'
import { roller } from '../parts/roller.js'
import { looseSheet } from '../parts/sheet.js'
import { slowRing } from '../parts/slowring.js'
import { warning } from '../parts/warning.js'
import { signs } from '../texts.js'

// The way up. The belfry that came down with her goes up again as soon as she sits in it, and it says so over the arch.
const wayUp = [at(138, 60, courtesy({ text: signs.porch, up: 8 }))]

// The wall closes. The stairs are there from T 0 to 10.5, and she has to be inside before the wall is.
const wallCloses = [
  at(52, 65, warning({ text: signs.breach, dx: -2 })),
  at(38, 65, lodging()),
  at(43, 48, lamp({ look: 'lantern', when: 'lived-in', cord: 12, free: true })),
  at(29, 57, lamp({ look: 'lantern', when: 'lived-in', cord: 12, free: true })),
  at(44, 57, lamp({ look: 'lantern', when: 'lived-in', cord: 12, free: true })),
]

// Stones for stairs. They lead to the best seat of the valley.
const stonesForStairs = [at(89, 52, deckchair({ arm: 48 }))]

// Your own bell hangs in tower/belfry.js, the door that listens in passages.js. Between them there is only its ring.
const ownBell = [slowRing()]

// Page four. Otis, to whom it belongs, is in people.js.
const pageFour = [looseSheet()]

// The underside, which comes down on whoever waits below it.
const underside = [hatch(), lodger()]

// The square of the Grandfather, and what he can do once he has it.
const oldClock = [roller(), at(127, 65, grandfather()), at(127, 62, missing())]

/** Puzzles 1 to 6. */
export const first = [wayUp, wallCloses, stonesForStairs, ownBell, pageFour, underside, oldClock]
