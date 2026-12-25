import { at } from '../kit/place.js'
import { lamp } from '../kit/parts/lamps/lamp.js'
import { dry, wet } from './parts/line.js'

// Only what one needs to read the rooms by. In the library they are lamps somebody has hung up, in the sea small
// things that shine by themselves. Whatever belongs to a riddle or to somebody is for those who come after.
const hung = (look, col, row, cord, dy = 0) =>
  at(col, row, lamp({ look, hang: true, cord, dy, page: dry }))
const bulb = (...where) => hung('bulb', ...where)
const lantern = (...where) => hung('lantern', ...where)
const glowing = (col, row, dx = 0) =>
  at(col, row, lamp({ look: 'mushroom', dx, page: wet, color: 0x5fb3ae }))

export const lights = [
  at(19, 5, lamp({ look: 'lantern', hang: true, cord: 46 })),
  at(16, 23, lamp({ look: 'moss', dy: -10 })),
  // Each at the first open square under its roof, so that the cord has something to hang from.
  lantern(45, 6, 44),
  lantern(74, 3, 92),
  lantern(90, 4, 76),
  lantern(110, 3, 92),
  ...[46, 55, 88, 112].map((col) => lantern(col, 19, 56)),
  bulb(60, 42, 42),
  bulb(78, 42, 36),
  bulb(92, 46, 36),
  bulb(108, 48, 26),
  bulb(126, 28, 52),
  bulb(144, 22, 40),
  bulb(170, 10, 30),
  bulb(181, 28, 24),
  bulb(188, 48, 24),
  // Under the boards of the shaft.
  bulb(168, 23, 30, 10),
  bulb(166, 43, 14, 10),
  at(139, 48, lamp({ look: 'bulb', hang: true, cord: 30 })),
  ...[61, 80, 104, 116, 146].map((col) => glowing(col, 57)),
  ...[66, 92, 118, 136, 169].map((col) => glowing(col, 37)),
  glowing(164, 57),
  glowing(193, 57),
]
