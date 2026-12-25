import { at } from '../kit/place.js'
import { lamp } from '../kit/parts/lamps/lamp.js'

// Only what one needs to find the way under ground. Every light stands or hangs where somebody could have put
// it, or grows there. The lamps on the boards, in the fair and on the water belong to those who come after.
const moss = (col, row, dx = 0) => at(col, row, lamp({ look: 'moss', dx }))
const mushroom = (col, row, more) => at(col, row, lamp({ look: 'mushroom', ...more }))
const bulb = (col, row, cord) => at(col, row, lamp({ look: 'bulb', hang: true, cord }))

export const lights = [
  // The cloakroom keeps one bulb on, for nobody.
  bulb(93, 41, 22),
  moss(106, 46),
  // The throat of the ghost train: a little at the top, nothing at all further down.
  moss(129, 29),
  mushroom(118, 40),
  // Where the small lights sleep it is never quite dark.
  mushroom(258, 47),
  mushroom(263, 47, { dx: 6 }),
  moss(265, 46),
  bulb(253, 42, 40),
  // The rain cellar, and the crawl to the hares.
  mushroom(289, 50),
  bulb(299, 42, 30),
  mushroom(309, 50, { dx: -6 }),
  moss(323, 49),
  moss(334, 49),
  moss(338, 37),
  moss(338, 55),
  // Pale things grow at the bottom of the lake as well.
  ...[146, 156, 166, 188, 203, 208, 229].map((col) => moss(col, bedAt(col) - 1)),
].flat()

function bedAt(col) {
  if (col < 158) return col === 146 || col === 156 ? 46 : 47
  if (col === 229) return 44
  return col === 188 || col === 208 ? 56 : 57
}
