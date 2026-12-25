import { at } from '../../kit/place.js'
import { chalkstone } from '../parts/chalkstone.js'
import { plan, stranger } from '../parts/stranger.js'

// Puzzle 9. Six blocks of chalk lie about in this land, and he can use every one of them.
export const bridge = [
  at(138, 60, chalkstone({ id: 'stone-chair' })),
  at(168, 43, chalkstone({ id: 'stone-island' })),
  at(120, 34, stranger({})),
  at(68, 84, plan({ dx: 4 })),
]
