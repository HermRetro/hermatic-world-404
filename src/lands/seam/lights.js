import { at } from '../kit/place.js'
import { lamp } from '../kit/parts/lamps/lamp.js'
import { dry, wet } from './parts/line.js'

// Only what one needs to read the rooms by. In the library they are lamps somebody has hung up, in the sea small
// things that shine by themselves. Whatever belongs to a riddle or to somebody is for those who come after.
const bulb = (col, row, cord) => at(col, row, lamp({ look: 'bulb', hang: true, cord, page: dry }))
const lantern = (col, row, cord) => at(col, row, lamp({ look: 'lantern', hang: true, cord, page: dry }))
const glowing = (col, row, dx = 0) =>
  at(col, row, lamp({ look: 'mushroom', dx, page: wet, color: 0x5fb3ae }))

export const lights = [
  at(19, 6, lamp({ look: 'lantern', hang: true, cord: 30 })),
  at(16, 24, lamp({ look: 'moss' })),
  ...[45, 74, 90, 110].map((col) => lantern(col, 5, 60)),
  ...[46, 55, 88, 112].map((col) => lantern(col, 20, 40)),
  bulb(60, 43, 26),
  bulb(78, 43, 20),
  bulb(92, 47, 20),
  bulb(108, 48, 26),
  bulb(126, 30, 20),
  bulb(144, 23, 24),
  bulb(170, 11, 14),
  bulb(168, 23, 40),
  bulb(181, 28, 24),
  bulb(164, 43, 16),
  bulb(188, 48, 24),
  at(139, 49, lamp({ look: 'bulb', hang: true, cord: 14 })),
  ...[61, 80, 104, 116, 146].map((col) => glowing(col, 57)),
  ...[66, 92, 118, 136, 166].map((col) => glowing(col, 37)),
  glowing(164, 57),
  glowing(193, 57),
]
