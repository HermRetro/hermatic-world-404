import { inTheCase } from './case.js'
import { alongTheWay } from './alongway.js'
import { below, roundTheBarrel, wheelsAndCorridors } from './elsewhere.js'
import { face } from './face.js'
import { shed, wheels } from './shed.js'
import { shop } from './shop.js'
import { snow } from './snow.js'
import { underTheBear } from './boiler.js'

/** Everything that is hidden here, and everything that only wants to be touched, room by room. */
export const secrets = [
  shed,
  wheels,
  underTheBear,
  inTheCase,
  face,
  snow,
  shop,
  wheelsAndCorridors,
  roundTheBarrel,
  alongTheWay,
  below,
]
