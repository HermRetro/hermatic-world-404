import { at } from '../kit/place.js'
import { lamp } from '../kit/parts/lamps/lamp.js'

// Only what one needs to find the way and to see where somebody lives. The jars at the stalls, the seven windows and
// the moths belong to those who come after.
const jar = (col, row, more = {}) => at(col, row, lamp({ look: 'paper', hang: true, ...more }))
const moss = (col, row, dx = 0) => at(col, row, lamp({ look: 'moss', dx }))
const storm = (col, row, more = {}) => at(col, row, lamp({ look: 'storm', ...more }))

export const lights = [
  storm(166, 35),
  storm(13, 4),
  jar(191, 25, { cord: 14 }),
  jar(192, 51, { cord: 10 }),
  jar(99, 27, { cord: 18 }),
  jar(101, 15, { cord: 8 }),
  jar(139, 27, { cord: 12 }),
  jar(111, 62, { cord: 8 }),
  // Up the inside of Old Hollow, every now and then a shelf that shines.
  moss(48, 71),
  moss(54, 62),
  moss(48, 53),
  moss(54, 44),
  moss(54, 38),
  moss(48, 17),
  at(20, 77, lamp({ look: 'candle' })),
  moss(35, 6),
].flat()
