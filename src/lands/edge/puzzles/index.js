import { ballast } from './ballast.js'
import { doormat } from './doormat.js'
import { ground } from './ground.js'
import { guestroom } from './guestroom.js'
import { keyboards } from './keys.js'
import { swallows } from './swallows.js'

// Everything that makes up a riddle, each in the file of its place.
export const puzzles = [...[ground, doormat, swallows, keyboards, guestroom, ballast]]
