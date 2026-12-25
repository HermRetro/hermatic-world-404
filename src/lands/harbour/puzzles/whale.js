import { at } from '../../kit/place.js'
import { gathering } from '../parts/swimmer/gathering.js'
import { swimmer, windowChair } from '../parts/swimmer/swimmer.js'

// Puzzle 13, the one without a flag: everything but one thing is called at the Crown, and then it comes as well.
export const withoutFlag = [
  at(193, 11, swimmer({ id: 'swimmer', by: ['crown'] })),
  at(198, 11, windowChair({ id: 'window-chair', sets: 'whale' })),
  at(212, 11, gathering({ id: 'gathering' })),
]
