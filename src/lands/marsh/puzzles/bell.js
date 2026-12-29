import { at } from '../../kit/place.js'
import { stone } from '../../kit/parts/loads/stone.js'
import { bell } from '../parts/bell.js'
import { bellRope, hookCrank } from '../parts/belfry.js'
import { bubbles } from '../parts/bubbles.js'

// Puzzle 9. A frame without a bell, and a bell on the bed of the lake that wants to float. Two stones lie on the
// floor of the belfry: with one of them on her head she stands firmly down there.
export const bellPuzzle = [
  at(169, 56, bell()),
  at(154, 27, hookCrank()),
  at(147, 27, bellRope()),
  at(156, 27, stone({ id: 'belfry-stone-1', solid: false })),
  at(158, 27, stone({ id: 'belfry-stone-2', solid: false, dx: -7 })),
]

/** Holes in the bed that breathe: two for the bell, one under the pier, one under the well. */
export const breath = [
  at(165, 56, bubbles({ id: 'breath-pit' })),
  at(150, 46, bubbles({ id: 'breath-shelf' })),
  at(226, 53, bubbles({ id: 'breath-roots' })),
  at(248, 55, bubbles({ id: 'breath-well' })),
]
