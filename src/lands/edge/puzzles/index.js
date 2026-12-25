import { ballast } from './ballast.js'
import { bridge } from './bridge.js'
import { flight } from './company.js'
import { doormat } from './doormat.js'
import { ground } from './ground.js'
import { guestroom } from './guestroom.js'
import { hay } from './hay.js'
import { holding } from './holding.js'
import { keyboards } from './keys.js'
import { thirdLamp } from './lamp.js'
import { landing } from './landing.js'
import { swallows } from './swallows.js'

// Everything that makes up a riddle, each in the file of its place.
export const puzzles = [
  ...[ground, doormat, swallows, keyboards, guestroom, ballast],
  ...[hay, flight, bridge, thirdLamp, landing, holding],
]
