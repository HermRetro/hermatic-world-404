import { at } from '../../kit/place.js'
import { slab } from './slab.js'

// Eight slabs, two wide, that hang in a row like the keys of a piano. They only go straight down, and what lies
// below then is a floor. See keyboard.js.
const count = 8

// A key can also be tapped from the ledge. The knock must land on an
// untouched key. Her own boots, a winding spring and the fork all do it.
function tap(it) {
  it.shaking = 0.08
}

const touch = { bobbin: tap, key: tap, fork: tap }

/** From this column on, in the row of the upper floor. */
export const keys = (col, row) =>
  Array.from({ length: count }, (_, n) =>
    at(
      col + 2 * n,
      row,
      slab({ id: 'key-' + n, wide: 2, drift: 0, after: 0.3, sure: true, sink: 150, touchedBy: touch, like: 'key', n }),
    ),
  )
