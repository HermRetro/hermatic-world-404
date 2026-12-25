import { at } from '../../kit/place.js'
import { keeper } from '../parts/keeps.js'
import { boughPuzzles } from './boughs.js'
import { curtainPuzzle } from './curtain.js'
import { dawn } from './dawn.js'
import { bells } from './doorbells.js'
import { finchesOnly } from './finches-only.js'
import { hillPuzzle } from './hill.js'
import { lost } from './lost.js'
import { move } from './move.js'
import { round } from './round.js'

// Every puzzle of the land, one file for each place or each of them.
export const puzzles = [
  boughPuzzles,
  lost,
  move,
  at(100, 4, keeper),
  curtainPuzzle,
  bells,
  finchesOnly,
  hillPuzzle,
  round,
  dawn,
].flat(3)

/** What the puzzles remember in a save. */
export const fresh = {
  // Who has been rung awake, in that order.
  bells: '',
  // Where stone, crate and anvil of the Pair lie by now, in pixels of the land, once they are off their bough.
  pile: ['', '', ''],
  // What lies on the boughs, and where the queen's box was last at rest.
  loads: '',
  queen: '',
  // Where the Hill is: 'away', 'seen' once somebody has found the nest without it, or nothing. How many cracks
  // its egg has.
  bird: '',
  egg: 0,
  // On which visit the chair below got its window: the leaf in it gets sharper from then on.
  leaf: 0,
}
