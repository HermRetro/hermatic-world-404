import { bellPuzzle, breath } from './bell.js'

/** Puzzles 9 to 15. */
export const secondPuzzles = [breath, bellPuzzle].flat(3)

/** What the save keeps of them: `bell` is 0 in the pit, 1 on the shelf, 2 under its beam. */
export const secondKept = { bell: 0 }
