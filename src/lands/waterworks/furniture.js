import { at } from '../kit/place.js'
import { campfire } from '../kit/parts/fire/campfire.js'
import { below } from './furniture/below.js'
import { gate as eastGate } from './furniture/gate.js'
import { upstairs } from './furniture/upstairs.js'
import { bell } from './parts/bell.js'
import { bones } from './parts/bones.js'
import { cage } from './parts/cage.js'
import { glimmer } from './parts/glimmer.js'
import { leaks, tangle } from './parts/leaks.js'
import { stars } from './parts/stars.js'
import { vein } from './parts/veins.js'
import { weed } from './parts/weed.js'
import { cabins, chair, curtain, gate, mirror, newtling } from './pieces/bathing.js'
import { boiler, chainWheel, pump, strainer } from './pieces/engines.js'
import { keepsakes, shelves, tallShelves } from './pieces/lost.js'
import { mosaic } from './pieces/mosaic.js'
import { fallen, hoops, mainWheel, organ, stool } from './pieces/nave.js'

const lamps = [
  // Damp Door and the pipe, Boiler Room.
  [16, 12], [31, 12], [28, 31], [4, 33], [26, 25],
  // Baths and Half Room.
  [43, 9], [78, 8], [66, 7], [78, 14],
  // Landing, Half Floor, Table, Rain Room.
  [84, 12], [112, 12], [85, 20], [124, 10], [154, 10], [166, 11], [194, 10],
  // Changing Rooms, Nave, East Gate, Cubby.
  [43, 29], [60, 29], [78, 33], [85, 33], [156, 33], [170, 30], [192, 33], [163, 41],
  // Pump House, Well, Crypt, Lost Property, Laundry.
  [166, 49], [181, 49], [194, 53], [194, 63], [174, 62], [89, 69], [100, 69], [114, 70], [61, 65], [77, 71],
  [28, 67], [9, 67],
] // prettier-ignore

// How many squares long each would like to be.
const weeds = [[84, 3], [86, 2], [105, 7], [107, 4], [113, 10], [115, 6], [123, 5], [125, 9], [127, 4], [147, 6], [149, 3], [153, 2]] // prettier-ignore

const wet = (vessel) => (w, it) => it.land.kept[vessel] > 0

// The great things that were built into the rooms. Nothing in here answers yet but the wheel of the main;
// whatever is to be played with stands before them.
const built = [
  at(32, 35, boiler()),
  at(37, 35, boiler()),
  at(60, 14, newtling()),
  at(44, 35, cabins({ dx: 8 })),
  at(57, 35, cabins({ dx: 8 })),
  at(50, 30, mirror({ dx: 8 })),
  at(130, 13, curtain('left')),
  at(149, 13, curtain('right')),
  at(180, 5, tangle()),
  at(171, 5, leaks({ wide: 13, glass: { dx: -80, tall: 44 }, when: 'garden' })),
  at(188, 15, chainWheel({ dy: 10, of: 'long-chain' })),
  at(195, 35, gate()),
  at(119, 35, organ()),
  at(141, 59, mainWheel({ dx: 8, tall: 592, hub: 128, dry: 355, when: 'main' })),
  [131, 138, 145].map((col) => at(col, 28, hoops())),
  at(95, 59, fallen({ dx: 8 })),
  at(121, 58, stool()),
  at(104, 61, mosaic()),
  weeds.map(([col, tall]) => at(col, 59, weed({ tall, era: 'now' }))),
  at(162, 43, chair()),
  at(173, 55, pump()),
  at(181, 55, strainer({ dx: -10 })),
  at(46, 71, shelves({ dx: 8, era: 'now' })),
  at(62, 73, tallShelves()),
  at(38, 59, keepsakes()),
  at(150, 73, bell({ id: 'bell-shell' })),
  at(136, 79, stars({ wide: 6, tall: 6 })),
]

// Water that is not in sight yet throws its light ahead.
const light = [
  at(50, 8, glimmer({ wide: 22, tall: 6, while: wet('b'), tone: '#1f5f63', bright: '#3d8f88' })),
  at(97, 8, glimmer({ wide: 20, tall: 5, while: wet('n'), tone: '#35566e', bright: '#4f8499' })),
  at(42, 34, glimmer({ wide: 26, tall: 8, while: wet('t'), tone: '#1f5f63', bright: '#34827f' })),
  at(125, 66, glimmer({ wide: 20, tall: 3, while: wet('w'), tone: '#1b4460', bright: '#2f6b80' })),
]

// The rock between the rooms is not empty either.
const veins = [
  [[139, 18.5], [161, 18.5], [161, 22.5]],
  [[170.5, 17.5], [183.5, 17.5], [183.5, 22.5], [171.5, 22.5]],
  [[170, 39.5], [181.5, 39.5], [181.5, 43], [173, 43]],
  [[162, 58.4], [173.5, 58.4]],
  [[157, 76.8], [197.5, 76.8]],
  [[20.5, 1.2], [37, 1.2]],
  [[9.5, 19.5], [9.5, 27.5], [2.5, 27.5]],
] // prettier-ignore

export const furniture = [
  at(94, 15, campfire({ n: 1 })),
  at(180, 35, campfire({ n: 2 })),
  at(66, 73, campfire({ n: 3 })),
  ...lamps.map(([col, row]) => at(col, row, cage())),
  built,
  upstairs,
  eastGate,
  below,
  light,
  veins.map((path, from) => at(...path[0].map(Math.floor), vein({ path, from }))),
  at(21, 79, bones()),
]
