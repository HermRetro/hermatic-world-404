import { at } from '../../kit/place.js'
import { scratched, sweep } from '../parts/sweep.js'

// Puzzle 3: whoever stands at the far end is taken far. The birds show where to.
export const swallows = [
  at(66, 43, scratched({ dy: -2 })),
  at(
    50,
    48,
    sweep({
      id: 'ledge',
      of: 'swallows',
      way: [
        [71, 44.5],
        [66, 56],
        [47, 50],
      ],
    }),
  ),
]
