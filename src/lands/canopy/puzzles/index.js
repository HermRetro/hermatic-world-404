import { bells } from './doorbells.js'

// Every puzzle of the land, one file for each place or each of them.
export const puzzles = [bells].flat(3)

/** What the puzzles remember in a save. */
export const fresh = {
  // Who has been rung awake, in that order.
  bells: '',
}
