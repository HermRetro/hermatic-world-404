import { bandstand } from './bandstand.js'
import { inFlower } from './bees.js'
import { bellPuzzle, breath } from './bell.js'
import { ridingOut } from './carousel.js'
import { cloakroom } from './cloakroom.js'
import { hiddenStreet } from './lower-ebb.js'
import { tide } from './tide.js'
import { highSeat, wheelPuzzle } from './wheel.js'

/** Puzzles 9 to 15. */
export const secondPuzzles = [
  breath,
  bellPuzzle,
  wheelPuzzle,
  cloakroom,
  tide,
  hiddenStreet,
  inFlower,
  highSeat,
  bandstand,
  ridingOut,
].flat(3)

/** What the save keeps of them: `bell` is 0 in the pit, 1 on the shelf, 2 under its beam. */
export const secondKept = { bell: 0 }
