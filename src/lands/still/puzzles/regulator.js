import { at } from '../../kit/place.js'
import { barrel } from '../../kit/parts/loads/barrel.js'
import { hatbox } from '../../kit/parts/loads/hatbox.js'
import { hers, keeper } from '../parts/hers.js'
import { regulator } from '../parts/regulator.js'

// A chair under the mountain. Fourteen turns want fourteen seconds and the workshop has ten and a half, unless
// something of hers on the floor of the supper holds up what comes through its ceiling. Any of these will do.
// The barrel stands on its end and does not roll, or she would push it out of every dent again.
export const underTheMountain = [
  at(32, 44, regulator()),
  at(48, 73, hers(barrel({ id: 'barrel', rolls: false }))),
  at(9, 34, hers(hatbox({ id: 'hatbox' }))),
  keeper(),
]
