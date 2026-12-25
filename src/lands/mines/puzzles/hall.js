import { at } from '../../kit/place.js'
import { crate } from '../../kit/parts/loads/crate.js'
import { chips } from '../parts/chips.js'
import { singingStone } from '../parts/singing-stone.js'

// 5, Both at Once. The twin at column 48 wants a low and a high voice together, and there is only a stump. But a
// voice can be carried to it: struck, thrown or set down beside the stump, both sound from one place.
export const hall = [
  // Somebody has done it before her: splinters of a rose needle lie on the stump and round it.
  at(57, 55, chips({ id: 'chips', dy: 1 })),
  at(66, 54, singingStone({ id: 'singing-stone', free: true, dy: -8 })),
  at(66, 55, crate({ id: 'crate-hall' })),
]
