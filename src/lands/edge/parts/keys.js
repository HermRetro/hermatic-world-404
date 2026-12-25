import { at } from '../../kit/place.js'
import { slab } from './slab.js'

// Eight slabs, two wide, that hang in a row like the keys of a piano. They only go straight down, and what lies
// below then is a floor. See keyboard.js.
const count = 8

/** From this column on, in the row of the upper floor. */
export const keys = (col, row) =>
  Array.from({ length: count }, (_, n) =>
    at(
      col + 2 * n,
      row,
      slab({ id: 'key-' + n, wide: 2, drift: 0, after: 0.3, sure: true, sink: 150, like: 'key', n }),
    ),
  )
