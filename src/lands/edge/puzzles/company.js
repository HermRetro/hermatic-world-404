import { at } from '../../kit/place.js'
import { company } from '../parts/company.js'
import { perched } from '../parts/perched.js'

// Puzzle 8. The slab on the Horn points at the island, and she could fly there if nobody came along.
export const flight = [
  at(78, 11, company({ on: 'horn' })),
  // The same birds, where one has all the time in the world to watch them: on the pole beside the slab.
  at(
    66,
    11,
    perched({
      id: 'swallows-top',
      seats: [
        [-1.2, 0],
        [-0.2, 0],
        [0.9, 0],
      ],
    }),
  ),
]
