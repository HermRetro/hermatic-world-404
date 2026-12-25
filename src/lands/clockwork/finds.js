import { lanternFar } from '../kit/behind/index.js'
import { longAgo } from './secrets/longago.js'
import { secrets } from './secrets/index.js'

/** Everything there is to find here, and what the handheld shows. */
export const finds = [secrets, longAgo]

// On the most distant beam somebody carries a lamp to and fro. Sit on the left ledge of the Case, and it is held out
// to the wall on the other side, behind which there is a room.
export const lantern = lanternFar({
  on: 'wheels',
  id: 'lantern:clockwork',
  from: { x: 7704, y: 516 },
  hint: { x: 8640, y: 740 },
})
