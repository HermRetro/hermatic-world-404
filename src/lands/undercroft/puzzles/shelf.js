import { lantern } from '../../kit/parts/loads/lantern.js'
import { at } from '../../kit/place.js'
import { bookGap, dampness, dryBook, wetBook } from '../parts/books.js'

// 9. The last shelf. The lift for books hangs on a stone that is a little heavier than she is. It has room for one
// more book. The dry ones are too light, and the other half of the shelf is damp.

export const shelf = [
  at(91, 95, bookGap({ id: 'book-gap', of: 'book-lift', when: 'lift', dx: 8 })),
  at(97, 95, dryBook({ id: 'dry-1', era: 'now' })),
  at(100, 92, dryBook({ id: 'dry-2', era: 'now' })),
  at(103, 95, wetBook({ id: 'wet-1', era: 'now' })),
  at(108, 90, wetBook({ id: 'wet-2', era: 'now' })),
  at(106, 95, dampness({ w: 9 * 16 })),
  // The way there is dark. Number 10 has a lamp to spare.
  at(133, 55, lantern({ id: 'shop-lantern', era: 'now' })),
]
