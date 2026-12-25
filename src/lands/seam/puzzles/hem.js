import { at } from '../../kit/place.js'
import { book } from '../parts/book.js'
import { den } from '../parts/den.js'
import { stand, topOfStand } from '../parts/furniture.js'
import { pan, wheel } from '../parts/pan.js'

// Puzzle 6. Whatever lies in the pan pulls the sea down, and swims off as soon as the sea is there. All but one.
export const hem = [
  at(24, 57, stand('lectern', { id: 'lectern' })),
  at(24, 57, book({ title: 'hermits', dy: -topOfStand('lectern') - 4, free: true })),
  pan(),
  at(9, 57, wheel({ id: 'hem-wheel' })),
  // HERMITS wants a small room. There is one in the hall, and somebody lives in it.
  at(120, 20, den({ id: 'den', sets: 'moved' })),
]
