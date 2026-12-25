import { at } from '../kit/place.js'
import { doorstep } from './parts/doorstep.js'
import { rolling } from './parts/rolling.js'
import { spout } from './parts/spout.js'
import { reads } from './parts/worm.js'

// What nobody has to find. The well, the exhibit, the Rim, the last card and the owl of the sea are with the
// puzzles; the door frame with the draught stands in `touch.js`.
export const secrets = [at(58, 37, doorstep()), at(82, 57, rolling()), at(117, 30, reads()), spout()]
