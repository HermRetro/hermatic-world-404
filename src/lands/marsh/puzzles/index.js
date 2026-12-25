import { weatherEye } from '../parts/sight.js'
import { lightsOut } from './boat.js'
import { boards } from './boards.js'
import { collector } from './collector.js'
import { frogHall } from './frogs.js'
import { ghostTrain } from './ghosts.js'
import { lostHouse } from './house.js'
import { roadLights } from './lights.js'

// Puzzles 1 to 8, from the first nice light to the house that is only in the water.
export const firstPuzzles = [
  weatherEye,
  boards,
  collector,
  frogHall,
  roadLights,
  ghostTrain,
  lostHouse,
  lightsOut,
].flat(3)

/**
 * What the save keeps of them. `concert` is 1 once the three gentlemen have sung what she asked for, `stilt`
 * once the heron has looked at her. `bow` is 1 when the heron has been given something and 2 when she has
 * bowed, and `out` says where that lies which it was given for.
 */
export const firstKept = { concert: 0, stilt: 0, bow: 0, out: '' }
