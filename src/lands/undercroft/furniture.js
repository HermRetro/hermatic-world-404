import { at } from '../kit/place.js'
import { campfire } from '../kit/parts/fire/campfire.js'
import { lamp } from '../kit/parts/lamps/lamp.js'

// The simplest light: warm where somebody lives, cool where something waits.
const warm = 0xffb070
const cool = 0x9aa6ff
const paper = (radius = 78, cord = 26) => lamp({ look: 'paper', color: warm, radius, cord })
const bulb = (radius = 66, cord = 26) => lamp({ look: 'bulb', color: warm, radius, cord })
const candle = () => lamp({ look: 'candle', color: warm, radius: 58 })
const street = () => lamp({ look: 'street', color: warm, radius: 104 })
const pale = (radius = 80, cord = 26) => lamp({ look: 'bulb', color: cool, radius, cord })

const fires = [
  at(104, 35, campfire({ n: 1 })),
  at(14, 35, campfire({ n: 2 })),
  at(152, 75, campfire({ n: 3 })),
]

const lamps = [
  // Number 11
  at(10, 4, bulb()),
  at(27, 4, bulb(70, 40)),
  at(20, 17, candle()),
  // The Round Room and Steep Street
  at(57, 15, candle()),
  at(73, 15, candle()),
  at(84, 3, bulb(70, 20)),
  // Number 3 and the gap
  at(98, 11, { ...paper(78, 20), free: true }),
  at(97, 9, candle()),
  at(114, 4, bulb(60, 12)),
  // The school
  at(131, 3, bulb(70, 60)),
  at(141, 3, bulb(70, 22)),
  at(139, 7, candle()),
  // The West Gate
  at(20, 25, bulb(70, 40)),
  at(38, 37, street()),
  // The hall
  at(41, 45, candle()),
  at(73, 40, candle()),
  at(68, 54, street()),
  at(50, 51, candle()),
  // The post office
  at(81, 32, bulb(60, 10)),
  at(103, 24, paper(70, 12)),
  at(91, 24, bulb(66, 60)),
  // The theatre
  at(128, 24, bulb(70, 30)),
  at(120, 32, bulb(56, 8)),
  at(147, 22, pale(110, 60)),
  // The bath
  at(9, 43, bulb(60, 10)),
  at(20, 41, paper(84, 30)),
  at(37, 43, bulb(56, 8)),
  // The lane and Number 9
  at(82, 43, bulb(60, 20)),
  at(97, 44, paper(74, 44)),
  at(108, 53, bulb(56, 6)),
  at(118, 53, bulb(56, 6)),
  at(111, 45, paper(74, 12)),
  // The lamp shop
  at(123, 44, bulb(60, 40)),
  at(129, 52, candle()),
  at(138, 42, paper(80, 40)),
  at(144, 43, bulb(60, 100)),
  // The fallen tower
  at(18, 65, bulb(64, 20)),
  at(41, 65, bulb(64, 20)),
  at(54, 66, bulb(64, 20)),
  at(70, 70, bulb(56, 8)),
  // Number 8
  at(87, 62, paper(80, 60)),
  at(94, 77, candle()),
  at(118, 73, bulb(50, 8)),
  // The inn
  at(127, 66, paper(80, 30)),
  at(134, 65, paper(80, 40)),
  at(143, 65, paper(70, 30)),
  // The small room: one lamp to read by
  at(20, 85, paper(76, 60)),
  // The cave of the head
  at(44, 87, pale(76, 30)),
  at(62, 79, pale(120, 40)),
  at(76, 86, pale(66, 40)),
  // The lowest cellar
  at(86, 95, candle()),
  // The store of doors
  at(123, 89, bulb(60, 10)),
  at(132, 84, bulb(72, 50)),
  at(144, 85, bulb(64, 40)),
  at(153, 83, bulb(60, 40)),
]

export const furniture = [fires, lamps]
