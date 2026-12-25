import { at } from '../../kit/place.js'
import { company } from '../parts/company.js'
import { perched } from '../parts/perched.js'

// Puzzle 8. The slab on the Horn points at the island, and she could fly there if nobody came along.
export const flight = [
  at(78, 11, company({ on: 'horn' })),
  // The same birds, where one has all the time in the world to watch them: between the bell, the pole and the slab.
  at(
    71,
    11,
    perched({
      id: 'swallows-top',
      seats: [
        [-0.9, 0],
        [-0.1, 0],
        [2.1, 0],
      ],
    }),
  ),
]
