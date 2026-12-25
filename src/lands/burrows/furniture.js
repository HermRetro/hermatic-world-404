import { at } from '../kit/place.js'
import { campfire } from '../kit/parts/fire/campfire.js'
import { lamp } from '../kit/parts/lamps/lamp.js'
import { glow } from '../kit/parts/lamps/glow.js'

// The simplest light: a jar where people come by, moss where nobody does, three fires.
const amber = 0xff9a51
const jar = (radius = 70, cord = 20) => lamp({ look: 'lantern', color: amber, radius, cord })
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
  at(73, 7, jar(60, 20)),
  at(46, 14, candle()),
  at(58, 14, candle()),
  at(77, 11, jar(60, 36)),
  // The Seed Store
  at(3, 26, jar(70, 6)),
  at(15, 23, jar(70, 52)),
  at(28, 23, jar(70, 68)),
  at(37, 25, jar(60, 36)),
  // The Great Root
  at(42, 29, candle()),
  at(43, 37, candle()),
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
  at(37, 40, jar(80, 20)),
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
  at(33, 75, candle()),
  at(37, 73, jar(60, 20)),
  // The Drip
  at(47, 67, candle()),
  at(43, 73, candle()),
  at(59, 64, jar(60, 36)),
  at(76, 53, jar(70, 196)),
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
  at(102, 61, jar(60, 100)),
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

export const furniture = [fires, lamps, glows]
