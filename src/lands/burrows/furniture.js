import { at } from '../kit/place.js'
import { campfire } from '../kit/parts/fire/campfire.js'
import { lamp } from '../kit/parts/lamps/lamp.js'
import { glow } from '../kit/parts/lamps/glow.js'
import { sign } from '../kit/parts/notes/sign.js'
import { features } from './parts/features.js'
import { jam } from './parts/jam.js'
import { needles } from './parts/needles.js'
import { roundDoor } from './parts/rounddoor.js'
import { shutters } from './parts/shutters.js'
import { signs } from './texts.js'

// The simplest light: a jar where people come by, moss where nobody does, three fires.
const amber = 0xff9a51
const jar = (radius, cord) => jam({ radius, cord })
const candle = () => lamp({ look: 'candle', color: amber, radius: 60 })
const moss = (radius) => glow({ look: 'moss', mood: 'calm', radius })
// This moss grows on him and goes where his blanket goes.
const onHim = (radius) => ({ ...moss(radius), him: true })

const fires = [
  at(141, 14, campfire({ n: 1 })),
  at(101, 55, campfire({ n: 2 })),
  at(112, 71, campfire({ n: 3 })),
]

const lamps = [
  // Mole End
  at(131, 6, jar(70, 52)),
  at(149, 8, jar(60, 36)),
  at(156, 14, candle()),
  // The Rafters
  at(82, 9, jar(70, 68)),
  at(104, 14, candle()),
  at(116, 9, jar(70, 36)),
  // Rabbit Row
  at(74, 2, jar(60, 20)),
  at(52, 4, candle()),
  at(50, 7, jar(60, 20)),
  at(75, 7, jar(60, 20)),
  at(48, 14, candle()),
  at(58, 14, candle()),
  at(77, 11, jar(60, 36)),
  // The Seed Store
  at(3, 26, jar(70, 6)),
  at(18, 24, jar(70, 20)),
  at(28, 23, jar(70, 68)),
  at(37, 25, jar(60, 36)),
  // The Great Root
  at(42, 29, candle()),
  at(50, 37, candle()),
  at(46, 43, candle()),
  at(110, 27, candle()),
  at(116, 35, candle()),
  at(114, 43, candle()),
  at(76, 27, candle()),
  at(85, 42, candle()),
  at(73, 55, candle()),
  at(116, 55, candle()),
  // The Mole Works
  at(130, 26, jar(80, 84)),
  at(141, 27, candle()),
  at(151, 27, candle()),
  at(143, 25, jar(70, 116)),
  at(122, 35, candle()),
  // The Museum
  at(38, 40, jar(80, 20)),
  at(29, 41, jar(70, 36)),
  at(22, 41, jar(70, 52)),
  at(14, 43, jar(70, 20)),
  at(8, 52, candle()),
  at(18, 41, jar(60, 148)),
  at(5, 47, candle()),
  // The Back Rooms
  at(8, 62, jar(80, 20)),
  at(25, 66, jar(60, 36)),
  at(34, 68, candle()),
  at(33, 74, candle()),
  at(37, 73, jar(60, 20)),
  // The Drip
  at(47, 67, candle()),
  at(43, 73, candle()),
  at(59, 64, jar(60, 36)),
  at(76, 52, jar(70, 212)),
  // The Glow Cellar: one lamp, and she never puts it out
  at(138, 55, lamp({ look: 'street', color: amber, radius: 210 })),
  at(156, 44, candle()),
  // The Boot Room and The Drop
  at(122, 71, candle()),
  at(131, 66, jar(80, 68)),
  at(156, 66, jar(80, 36)),
  at(128, 90, candle()),
  at(155, 91, candle()),
  // Blanket, low and warm
  at(90, 65, jar(80, 52)),
  at(110, 61, jar(60, 100)),
  at(117, 67, jar(60, 20)),
]

const glows = [
  at(27, 14, moss(60)),
  at(7, 14, moss(60)),
  at(2, 92, moss(70)),
  at(25, 89, onHim(60)),
  at(37, 88, onHim(70)),
  at(55, 85, moss(60)),
  at(76, 89, onHim(70)),
  at(88, 88, onHim(70)),
  at(103, 90, onHim(70)),
  at(113, 89, onHim(60)),
]

// Behind these live the rabbits. Nobody has ever got the numbers to come out right.
const [one, two, three, third, five, again] = signs.rabbitRow
const doors = [
  at(43, 14, roundDoor({ number: one })),
  at(53, 15, roundDoor({ number: two })),
  at(62, 14, roundDoor({ number: three })),
  at(54, 9, roundDoor({ number: third })),
  at(67, 9, roundDoor({ number: five })),
  at(61, 4, roundDoor({ number: again, half: 11 })),
]

// Six windows in the great root. Somebody is at home behind all of them.
const windows = [
  at(75, 27, shutters({ up: 92 })),
  at(84, 42, shutters({ up: 170 })),
  at(75, 42, shutters({ up: 118, curtain: true })),
  at(86, 42, shutters({ up: 92 })),
  at(76, 55, shutters({ up: 104 })),
  at(84, 55, shutters({ up: 138, curtain: true })),
]

const words = [
  at(80, 42, sign({ text: signs.taproot, look: 'panel', stuff: 'wood', up: 84 })),
  at(149, 35, sign({ text: signs.moleWorks, look: 'panel', stuff: 'wood', font: 'small', up: 52 })),
  at(155, 35, sign({ text: signs.waterworks, look: 'panel', stuff: 'wood', font: 'small', up: 38 })),
  at(139, 91, sign({ text: signs.drop, points: -1 })),
]

// His face, for as long as he lies on his back.
const him = [
  at(11, 92, features()),
  at(17, 92, features({ part: 'ear' })),
  at(51, 89, features({ part: 'mitten' })),
  at(11, 92, features({ part: 'nape' })),
]

const work = [at(103, 60, needles())]

export const furniture = [fires, lamps, glows, doors, windows, words, him, work]
