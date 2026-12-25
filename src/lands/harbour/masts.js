import { at } from '../kit/place.js'
import { balance } from './parts/balance.js'
import { cloth } from './parts/cloth.js'
import { hoist } from './parts/hoist.js'

// What the land says before anybody in it has said a word: the sentence that both keepers leave standing for ever,
// words that have gone out of use, and a balance that notices her.
const flags = [
  at(106, 6, hoist({ id: 'ada-line', flags: ['kettle', 'come'], long: 178 })),
  at(153, 10, hoist({ id: 'bram-line', flags: ['kettle', 'come'], long: 178 })),
]

const retired = [
  at(84, 33, cloth({ id: 'fish', word: 'fish' })),
  at(91, 33, cloth({ id: 'cake', word: 'cake' })),
  at(96, 34, cloth({ id: 'spectacles', word: 'spectacles' })),
]

export const signs = [flags, retired, at(173, 28, balance({ id: 'balance' }))].flat(2)
