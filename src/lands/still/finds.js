import { at } from '../kit/place.js'
import { girlThen } from '../kit/parts/finds/girl.js'
import { odd } from '../kit/parts/finds/odd.js'
import { sign } from '../kit/parts/notes/sign.js'
import { odds } from '../odds.js'
import { airDoor } from './parts/airdoor.js'
import { cushion } from './parts/alone.js'
import { cup } from './parts/cup.js'
import { doves, doveNest } from './parts/doves.js'
import { cloakroom } from './parts/hollow.js'
import { longTable, ticks } from './parts/longtable.js'
import { bouncer, coilOf, lookout, sweeper } from './parts/mole.js'
import { boy, inLine, stalls } from './parts/town.js'
import { oldPane } from './look/window.js'
import { columnThree, guestList, sixthPlace } from './papers.js'
import { signs } from './texts.js'
import { broken } from './tower/times.js'

// The odd thing stands on the low chest of the workshop, and the workshop stands until half past ten.
const timer = at(28, 43, {
  ...odd({ ...odds.still, when: (w, it) => it.land.kept.t < broken.workshop }),
  free: true,
})

const secrets = [
  // The room behind the flap in the Loft.
  at(2, 23, cushion()),
  // Two doves, and the hole they live in.
  doves,
  at(15, 27, doveNest()),
  cup(),
  // What the man in the rain walked into.
  at(90, 65, cloakroom(), { ...sixthPlace(), dx: -14 }),
  // Under the fifth dent.
  at(71, 66, lookout()),
  at(67, 73, sweeper()),
  at(71, 73, bouncer()),
  at(65, 71, coilOf(0)),
  at(69, 71, coilOf(1)),
  at(73, 71, coilOf(2)),
  // A door in the air, and what is behind it on the old page.
  at(26, 34, airDoor()),
  at(28, 34, guestList()),
  // On the papers of every Tuesday, once it is Wednesday.
  at(118, 65, { ...columnThree(), dx: 6, dy: -13 }),
]

const girl = girlThen(/** @type {any} */ ({ id: 'girl:still', does: 'look', sits: true, dy: -13 }))

// Through the handheld: an inn in a clock tower on a market square, supper at six.
const longAgo = [
  at(31, 34, longTable()),
  at(31, 34, girl),
  at(37, 31, { ...oldPane({ w: 48, h: 64, bars: 1 }), dy: 6 }),
  [36, 38].map((col) => at(col, 21, { ...oldPane({ w: 16, h: 64, bars: 0 }), dy: 6 })),
  at(33, 29, ticks(0)),
  at(29, 38, ticks(0)),
  at(54, 65, sign({ text: signs.inn, look: 'board', era: 'then' })),
  at(66, 65, stalls[0]),
  at(72, 65, stalls[1]),
  at(63, 65, boy()),
  [76, 78, 80, 82].map((col, n) => at(col, 65, inLine[n])),
  at(84, 65, sign({ text: signs.queue, look: 'board', era: 'then' })),
]

/** What can be found here, and who can be seen on the old page. */
export const finds = [timer, secrets, longAgo]
