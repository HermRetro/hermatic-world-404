import { weatherEye } from '../parts/sight.js'
import { lightsOut } from './boat.js'
import { boards } from './boards.js'
import { frogHall } from './frogs.js'
import { ghostTrain } from './ghosts.js'
import { lostHouse } from './house.js'
import { roadLights } from './lights.js'

// Puzzles 1 to 8, from the first nice light to the house that is only in the water.
export const firstPuzzles = [
  weatherEye,
  boards,
  frogHall,
  roadLights,
  ghostTrain,
  lostHouse,
  lightsOut,
].flat(3)

/** What the save keeps of them: `concert` is 1 once the three gentlemen have sung what she asked for. */
export const firstKept = { concert: 0 }
