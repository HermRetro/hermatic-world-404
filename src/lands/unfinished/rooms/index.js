import { below } from './below.js'
import { hall } from './hall.js'
import { line } from './line.js'
import { street } from './street.js'
import { things } from './things.js'
import { west } from './west.js'

/** Rooms of nothing but paper and the board under it: they are there to be seen past the edges of the others. */
const full = (sign, ...places) => places.map((at) => ({ at, map: Array(20).fill(sign.repeat(40)) }))

export const rooms = [
  ...west,
  ...things,
  ...hall,
  ...below,
  ...street,
  ...line,
  ...full('#', [4, 0], [0, 3], [1, 3], [2, 3], [3, 3], [4, 3], [5, 3]),
  // The roll of paper at the end of it all goes down as far as anybody can see.
  { at: [5, 2], map: Array(20).fill('@'.repeat(38) + '%%') },
]
