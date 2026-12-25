import { at } from '../../kit/place.js'
import { square } from '../../kit/parts/squares/square.js'
import { contrary } from '../parts/contrary.js'
import { wicker } from '../parts/wicker.js'

// Puzzle 10: one wall is only there in light, and seven squares on a way is only there in light. Something in the
// place of the one, a lantern before the other.
export const cellar = [
  at(148, 69, wicker),
  at(156, 69, contrary),
  at(171, 69, square({ art: 'thumbnail-2' })),
]
