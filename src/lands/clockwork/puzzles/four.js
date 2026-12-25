import { at } from '../../kit/place.js'
import { greenRoom } from '../parts/greenroom.js'
import { groove, parade, stageDoor } from '../parts/parade.js'

// Puzzle 11, At Four Nothing Came Out. Out of the trap at column 110, over the plinth and to the small door at 136.
// At four the place on the disc is free.
const way = { rise: 32, long: 29 * 16, short: 4 * 16 }

export const four = [
  at(110, 37, { kind: groove, w: 32, h: 6, free: true, dx: 8, ...way }),
  at(110, 37, parade({ id: 'parade', dx: 8, ...way })),
  at(136, 37, stageDoor({ id: 'green-door', dx: -9 })),
  at(143, 37, greenRoom({ id: 'green-room', of: 'parade' })),
]
