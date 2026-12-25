import { at } from '../../kit/place.js'
import { slab, lying } from './slab.js'

// Eight slabs, two wide, that hang in a row like the keys of a piano. They only go straight down, and what lies
// below then is a floor. Once all of them lie, a lid opens at its near end for good.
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

/** The `when` of the lid: whoever comes from below pushes it open, whoever comes from above has played. */
export const played = (sets, below) => (w, it) => {
  if (below(w, it)) return true
  const all = it.land.things.filter((one) => one.name?.startsWith('key-'))
  if (!all.every(lying)) return false
  w.set(it.land, sets, true, true)
  return true
}
