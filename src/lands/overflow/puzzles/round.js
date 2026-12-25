import { at } from '../../kit/place.js'
import { books } from '../parts/books.js'
import { paper } from '../parts/paper.js'

// Beside the way of the Arrow: a step up to the rim of the bin and to the shelf over the ledge, and something
// for feet to hold on to where all that polish is.
export const round = [
  at(148, 35, books({ id: 'dictionaries', dx: 8 })),
  at(146, 38, paper({ id: 'ramp-paper', long: 24 })),
]
