import { at } from '../kit/place.js'
import { campfire } from '../kit/parts/fire/campfire.js'
import { lamp } from '../kit/parts/lamps/lamp.js'
import { candle } from './parts/candle.js'
import { puddle } from './parts/drop.js'
import { drowned } from './parts/drowned.js'
import { firstNote } from './parts/first-note.js'
import * as people from './parts/furnishings.js'
import { hanging, hooks } from './parts/hung.js'
import { barrow, changer, dangling, gifts, heap, rails, stall, tally, tools } from './parts/leftovers.js'
import { organ } from './parts/organ.js'
import { shine } from './parts/shine.js'
import { stone } from './parts/stone.js'
import { sun } from './parts/sun.js'
import { rootTips, teeth } from './parts/teeth.js'
import { arches, window } from './parts/timbers.js'
import { twin } from './parts/twin.js'
import { ore, veins } from './parts/vein.js'
import { old, second } from './parts/worn.js'

// Light first: the yellow of a head-lamp where somebody comes by, crystal where nobody does, and from above,
// down two shafts, that of a colder place.
const yellow = 0xffcc87
const hung = (cord = 20, radius = 60) => lamp({ look: 'lantern', color: yellow, radius, cord })
const [low, middle, high] = ['low', 'middle', 'high'].map(
  (voice) =>
    (size = 0, more = {}) =>
      stone({ voice, size, ...more }),
)

const fires = [
  at(10, 15, campfire({ n: 1 })),
  at(136, 35, campfire({ n: 2 })),
  at(122, 67, campfire({ n: 3 })),
]

const lamps = [
  at(61, 5, hung(34, 70)),
  at(77, 7, hung(14)),
  at(100, 4, hung(40, 70)),
  at(152, 7, hung(14, 70)),
  at(143, 25, hung(60, 70)),
  at(121, 32, hung(4, 50)),
]

const shafts = [
  at(17, 13, people.lining({ id: 'cage-shaft', tall: 224, dx: 8 })),
  at(17, 13, shine({ dx: 8, w: 60, h: 224 })),
  at(112, 15, shine({ dx: 8, w: 84, h: 256, color: '#c9d8f0', glow: 0x8fa8d8, motes: 26 })),
]

// Every stone by its voice, in the places the puzzles count on.
const stones = [
  // Shift Change and the Lamp Room
  at(22, 13, middle(1)),
  at(39, 13, middle(1)),
  at(76, 13, high()),
  // The Whistling Shaft
  at(87, 15, low(1)),
  at(106, 15, middle(1)),
  // The causeway, and the hall under it
  at(78, 43, low(0, { id: 'voice-1' })),
  at(85, 43, middle(0, { id: 'voice-2' })),
  at(89, 43, high(0, { id: 'voice-3' })),
  at(96, 43, low(0, { id: 'voice-4' })),
  at(48, 55, twin({ id: 'twin-hall', voices: ['low', 'high'], sets: 'canon' })),
  at(57, 55, low(1)),
  // The Canon
  at(8, 55, low()),
  at(20, 55, twin({ id: 'twin-canon', voices: ['low', 'middle'], sets: 'plug' })),
  at(32, 55, middle()),
  // The Points
  at(128, 35, middle()),
  at(
    148,
    35,
    twin({ id: 'twin-wire', voices: ['low', 'middle'], sets: 'wire', within: 0.7, widens: 0 }),
  ),
  at(156, 35, low(1)),
  // The Drowned Level
  at(127, 45, high()),
  at(134, 52, low(1, { wet: true })),
  at(
    148,
    52,
    twin({ id: 'twin-wet', voices: ['low', 'high'], sets: 'grate', slung: true, wet: true, free: true }),
  ),
  // The Fifth Cup
  at(136, 73, low(0, { id: 'cup-low' })),
  at(148, 62, middle(0, { slung: true, free: true })),
  at(130, 66, high(0, { slung: true, free: true, dy: -10 })),
]

// Small ones that nobody has ever struck.
const wild = [
  at(24, 34, middle(2, { radius: 60 })),
  at(45, 37, high(2, { radius: 56 })),
  at(64, 55, high(2)),
  at(70, 56, middle(2)),
  at(19, 73, high(2, { radius: 60 })),
  at(41, 67, low(2, { radius: 56 })),
  at(94, 67, high(2, { radius: 60 })),
  at(118, 67, middle(2, { radius: 56 })),
]

const ores = [
  veins(14, 34, 12, { step: 9, but: [32] }),
  veins(13, 27, 34, { step: 7 }),
  veins(82, 108, 13, { step: 8, but: [82, 90] }),
  veins(141, 154, 34, { step: 6 }),
  veins(122, 146, 44, { step: 8 }),
  veins(130, 148, 72, { step: 18, rest: 0.3 }),
  // In the Long Quiet they are all there is to see by.
  veins(39, 116, 66, { step: 6, rest: 0.55, but: [45, 51, 105, 111] }),
  veins(20, 116, 73, { step: 7, rest: 0.5, but: [97] }),
  at(8, 72, ore({ tone: 'rose', seed: 4, rest: 0.6, id: 'vein-bed' })),
]

const moss = [
  at(20, 64, lamp({ look: 'moss', radius: 60 })),
  at(32, 65, lamp({ look: 'moss', radius: 60 })),
]

const water = [
  [132, 49],
  [137, 52],
  [141, 49],
  [145, 54],
].map(([col, row]) => at(col, row, drowned()))

// What feels a sound go by and shows it: the pipes of the shaft, a candle on every pillar of the Canon, puddles,
// and what hangs on the hooks along the haulage way.
const listeners = [
  at(100, 15, organ()),
  ...[7, 15, 23, 31].map((col, n) =>
    at(col, 50, candle({ id: 'candle-' + col, tall: [9, 5, 12, 7][n] })),
  ),
  ...[
    { col: 20, row: 35 },
    { col: 55, row: 74, wide: 62 },
    { col: 99, row: 74, wide: 54, every: 5 },
    { col: 68, row: 67, wide: 38, every: 11 },
    { col: 123, row: 35, wide: 40, every: 9 },
    { col: 139, row: 73, wide: 50, every: 8 },
  ].map(({ col, row, ...more }) => at(col, row, puddle({ id: `puddle-${col}`, ...more }))),
  ...[49, 64, 94, 109].map((col, n) => at(col, 72, dangling({ id: 'hung-' + col, what: n % 3, dx: 1 }))),
  at(115, 74, heap({ id: 'heap' })),
]

const pieces = [
  // The tools of the first shift, and at the foot of the Gap the board on which they counted
  at(2, 15, tools({ dx: 4 })),
  at(29, 35, tally()),
  // Before the Old Mouth, on the ledge over the adit, and at the pool
  at(9, 35, gifts()),
  at(17, 29, barrow()),
  at(123, 45, changer()),
  // The pony's stall on the haulage way, and rails that run into the rock
  at(86, 74, stall()),
  at(115, 55, rails({ dx: 9 })),
  at(61, 13, arches({ id: 'arches', dx: 8 })),
  at(155, 11, window({ id: 'window', dy: 8, free: true })),
  at(70, 26, sun({ id: 'sun', long: 8, burns: 'home:mines-2' })),
  at(5, 35, old({ id: 'old-mouth', dx: 8 })),
  at(4, 55, second({ id: 'second-mouth' })),
  // The Lamp Room
  hooks(44, 9, 4, 4),
  hooks(50, 9, 6, 4),
  at(45, 13, people.bunk()),
  at(51, 13, people.desk()),
  // The cabin: a stove, five nails, a chair at the window
  at(151, 13, people.stove()),
  at(151, 9, people.pipe({ free: true })),
  at(148, 9, people.nails({ free: true, dx: 8 })),
  at(154, 13, people.choirChair()),
  // The two balconies
  at(48, 37, people.bench()),
  at(116, 35, people.railing()),
  // Six chairs before the mouth, and the last looks away
  ...[0, 1, 2, 3, 4].map((n) => at(11, 55, people.choirChair({ turned: true, dx: n * 21 }))),
  at(18, 55, people.choirChair()),
  at(132, 35, people.turntable({ id: 'turntable', layer: -3, era: 'now' })),
  at(11, 73, people.bed({ id: 'bed', layer: -3, era: 'now' })),
  teeth(75, 84, 55),
  at(101, 64, rootTips({ id: 'root-tips', dy: -6 })),
  // Six helmets, each on its own nail in a roof that is not even.
  ...[
    [60, 61, 62],
    [62, 61, 66],
    [65, 61, 60],
    [67, 62, 48],
    [70, 63, 34],
    [72, 63, 30],
  ].map(([col, row, long], n) => at(col, row, hanging({ id: 'helmet-' + col, tone: n, long }))),
]

export const furniture = [
  fires,
  lamps,
  shafts,
  stones,
  wild,
  ores,
  moss,
  water,
  listeners,
  pieces,
  firstNote({ id: 'first-note', square: [0, 0] }),
]
