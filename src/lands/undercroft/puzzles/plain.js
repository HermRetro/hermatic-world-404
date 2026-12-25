import { at } from '../../kit/place.js'
import { flight } from '../parts/flight.js'
import { armchair, readingLamp } from '../parts/reader.js'

// The plainest places of the land. Nothing has to be found out here, yet each of them answers.
export const plain = [
  // The tower, along the side of its stairs
  flight(21, 33, 73, true),
  flight(35, 47, 73, false),
  flight(49, 58, 73, true),
  // The small room
  at(17, 93, armchair({ id: 'armchair', beside: 'reading-lamp', dx: 8 })),
  at(19, 93, readingLamp({ id: 'reading-lamp', dx: 8 })),
]
