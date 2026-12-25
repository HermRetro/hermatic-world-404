import { at } from '../kit/place.js'
import { lamp } from '../kit/parts/lamps/lamp.js'
import { jelly } from './parts/jelly.js'
import { dry, wet } from './parts/line.js'

// Only what one needs to read the rooms by. In the library they are lamps somebody has hung up, and each of them is
// a jellyfish in the sea. What belongs to a riddle or to somebody stands with the riddle.
const both =
  (look, skin) =>
  (col, row, cord, dx = 0) => [
    at(col, row, lamp({ look, hang: true, cord, dx, page: dry })),
    at(col, row, jelly({ cord, dx, skin })),
  ]
const lantern = both('lantern', 'warm')
const bulb = both('bulb', 'cool')
// Where the sea has something else in the place of the lamp.
const alone = (look, col, row, cord, dy = 0) =>
  at(col, row, lamp({ look, hang: true, cord, dy, page: dry }))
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
  alone('bulb', 144, 22, 40),
  bulb(170, 10, 30),
  alone('bulb', 181, 28, 24),
  bulb(188, 48, 24),
  // Under the boards of the shaft.
  alone('bulb', 168, 23, 30, 10),
  alone('bulb', 166, 43, 14, 10),
  // The glass room, and the way through the book, where somebody has gone before with jars.
  at(139, 48, lamp({ look: 'bulb', hang: true, cord: 30 })),
  ...[122, 147].map((col) => at(col, 54, lamp({ look: 'jar', hang: true, cord: 8, page: dry }))),
  ...[61, 80, 104, 118, 146].map((col) => glowing(col, 57)),
  ...[66, 92, 118, 136, 169].map((col) => glowing(col, 37)),
  glowing(164, 57),
  glowing(193, 57),
]
