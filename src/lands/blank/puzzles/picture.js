// A Picture to Stand On. No line can be drawn on the other paper up there. But what somebody draws in the
// visitors' book stands on it, square for square, and holds. From behind it is the same, the wrong way round.
import { at } from '../../kit/place.js'
import { bird } from '../parts/book/bird.js'
import { desk } from '../parts/book/desk.js'
import { rows, treads } from '../parts/book/ground.js'

export const picture = [
  rows,
  treads,
  // Between the door and the window. Its worn place lies left of it, at column 116.
  at(118, 55, desk({ id: 'desk', dx: -8 })),
  at(120, 8, bird({ id: 'bird', free: true })),
]
