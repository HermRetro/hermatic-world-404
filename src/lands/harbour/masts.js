import { at } from '../kit/place.js'
import { balance } from './parts/balance.js'
import { cloth } from './parts/cloth.js'

// Words that have gone out of use, and a balance that notices her.
const retired = [
  at(84, 33, cloth({ id: 'fish', word: 'fish', dx: -10 })),
  at(91, 33, cloth({ id: 'cake', word: 'cake' })),
  at(96, 34, cloth({ id: 'spectacles', word: 'spectacles' })),
]

export const signs = [retired, at(173, 28, balance({ id: 'balance' }))].flat()
