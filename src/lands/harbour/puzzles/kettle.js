import { at } from '../../kit/place.js'
import { fogBell, stud } from '../parts/bell.js'

// Puzzle 9, kettle down: the house is not only a lift, it is the key as well. It is driven down onto the stud on Bell
// Rock, and what lies under the lid is this bell.
export const kettleDown = [
  at(129, 55, stud({ id: 'stud', sets: 'bellrock' })),
  at(128, 62, fogBell({ id: 'fog-bell', dx: 20, long: 93, answers: 'marsh/bell', free: true })),
]
