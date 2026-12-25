import { bandstand } from './bandstand.js'
import { inFlower } from './bees.js'
import { bellPuzzle, breath } from './bell.js'
import { ridingOut } from './carousel.js'
import { cloakroom } from './cloakroom.js'
import { tide } from './tide.js'
import { highSeat, wheelPuzzle } from './wheel.js'

/** Puzzles 9 to 15. */
export const secondPuzzles = [
  breath,
  bellPuzzle,
  wheelPuzzle,
  cloakroom,
  tide,
  inFlower,
  highSeat,
  bandstand,
].flat(3)

/** The carousel stood there already on the day of the fair. */
export const onBothPages = ridingOut.flat()

/** What the save keeps of them: `bell` is 0 in the pit, 1 on the shelf, 2 under its beam. */
export const secondKept = { bell: 0 }
