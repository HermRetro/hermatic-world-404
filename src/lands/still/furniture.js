import { at } from '../kit/place.js'
import { campfire } from '../kit/parts/fire/campfire.js'
import { source } from '../sound/source.js'
import { spring } from '../kit/parts/movers/spring.js'
import { bucket } from './parts/bucket.js'
import { clock } from './parts/clock.js'
import { glimpse } from './parts/glimpse.js'
import { held } from './parts/held.js'
import { oneDrop } from './parts/onedrop.js'
import { oldBell } from './parts/oldbell.js'
import { lies, trickle } from './parts/sand.js'
import { score } from './parts/score.js'
import { shadow } from './parts/shadow.js'
import * as cellar from './look/cellar.js'
import * as east from './look/east.js'
import * as stump from './look/stump.js'
import * as west from './look/west.js'
import { broken, end } from './tower/times.js'
import { signs } from './texts.js'

// Three fires, and the language of the land: clocks that show how far the tower has fallen, sand, and what trembles
// when something is held.
const language = [
  at(130, 33, campfire({ n: 1 })),
  at(122, 65, campfire({ n: 2 })),
  at(12, 23, campfire({ n: 3 })),

  // The scale of the fall. The storeys that move have their own.
  at(135, 33, clock({ lift: 68 })),
  at(127, 10, clock({ lift: 56 })),
  at(132, 65, clock({ lift: 72 })),
  at(29, 65, clock({ lift: 70 })),
  at(28, 55, clock({ lift: 60 })),
  at(91, 52, clock({ stick: true, lift: 30 })),

  // From the underside of the Lip into the Glass, and out of its neck.
  trickle({ col: 119, from: 40, to: 48 }),
  trickle({ col: 130, from: 50, to: 66 }),
  at(130, 49, lies.above),
  at(130, 65, lies.below),

  at(140, 49, oldBell()),

  // Two places where time is another matter: the Watch Room behind its flap, and the wine room.
  at(6, 23, glimpse({ long: 14 })),
  at(24, 73, glimpse({ when: '!cellar' })),

  held(),
  score(),
  oneDrop(),
]

// What stands in the tower's upper storeys is drawn with them, see look/.
const inn = [
  at(31, 53, { ...stump.window({ w: 64, h: 80, cross: 0.5 }), dx: 8, free: true }),
  at(31, 62, { ...stump.window({ w: 32, h: 64, cross: 0.5, blind: true }), dx: 8, free: true }),
  at(30, 55, stump.bedstead(), spring({ look: 'mattress', power: 3 })),
  at(33, 55, stump.nightstand()),
  at(28, 55, { ...stump.slippers(), dx: 4 }),
  at(34, 49, { ...stump.cage({ cord: 14 }), dx: 4, free: true }),
  at(28, 65, { ...stump.umbrellas(), dx: 10 }),
  at(45, 65, { ...stump.counter(), dx: 8 }),
  at(23, 63, { ...stump.innSign({ text: signs.inn }), dx: 8, free: true }),
]

const underTheRoad = [
  at(31, 73, { ...cellar.rack(), dx: 8 }),
  at(25, 73, { ...cellar.footprints(), dx: 8 }),
  at(34, 73, cellar.pier({ high: 6 * 16 })),
  at(28, 73, cellar.truck()),
  at(35, 73, { ...cellar.sconce({ lift: 46, power: 0.6 }), free: true }),
  at(43, 73, cellar.sconce({ lift: 58, out: (t) => t > broken.ground })),
  at(54, 74, cellar.sconce({ lift: 62 })),
  at(49, 74, cellar.tun()),
  at(58, 74, { ...cellar.tun({ mark: 1 }), dx: 4 }),
]

const lip = [
  at(121, 33, bucket()),
  at(145, 33, east.easel()),
  at(149, 32, east.canvases({ times: [0, 12, 40] })),
  at(133, 32, { ...east.sunkenWheel(), dx: 8 }),
  at(141, 26, { ...east.plumb({ long: 15 * 16 }), dx: 6, free: true }),
]

const stop = [
  at(126, 10, { ...east.bench(), dx: 6 }),
  at(134, 10, { ...east.luggage(), dx: -2 }),
  at(132, 10, { ...east.punch(), dx: 2 }),
  at(130, 6, { ...east.waiting({ long: 46 }), free: true }),
  east.signals({ cols: [29, 46, 62, 78, 94, 115], row: 6 }),
  at(10, 10, east.luggage({ small: true })),
]

const roof = [
  at(48, 4, { ...west.winding(), free: true }),
  at(68, 4, { ...west.signalBox(), free: true }),
  at(110, 4, west.boxes()),
  at(104, 4, west.tinyChairs()),
  at(106, 4, { ...west.scorched(), dx: 8 }),
]

const loft = [
  at(11, 34, west.cloakroom()),
  at(6, 44, west.cards()),
  at(14, 10, west.telescope()),
  // Behind the flap something goes on, once a second. Only who sits still hears it.
  at(
    3,
    23,
    source({
      sound: 'tick',
      every: 1,
      hidden: true,
      range: 300,
      volume: 0.6,
      when: (_, it) => it.land.kept.t < end && !it.land.state.ticking,
    }),
  ),
]

const porch = [
  at(118, 65, { ...east.reading(), dx: 1 }),
  at(118, 65, { ...east.papers(), dx: 6 }),
  at(125, 65, east.bowl({ letter: 'M.' })),
  at(142, 65, { ...west.jamb(), dx: -8 }),
  at(146, 63, { ...west.painting(), dx: 8, dy: -8 }),
]

const market = [
  at(105, 65, shadow()),
  at(100, 65, west.stall({ tones: ['#a45658', '#d5c3a4'] })),
  at(110, 65, west.stall({ tones: ['#5e5470', '#d99a5f'], wide: 50 })),
]

export const furniture = [language, inn, underTheRoad, lip, stop, roof, loft, porch, market]
