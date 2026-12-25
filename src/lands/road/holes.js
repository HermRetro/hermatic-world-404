import { greatHole } from '../kit/parts/squares/great-hole.js'
import { deadair } from './homes/deadair.js'
import { overflow } from './homes/overflow.js'
import { samehill } from './homes/samehill.js'
import { seam } from './homes/seam.js'
import { smallEast } from './homes/small-east.js'
import { smallMiddle } from './homes/small-middle.js'
import { smallWest } from './homes/small-west.js'
import { still } from './homes/still.js'
import { thumbnail } from './homes/thumbnail.js'
import { underside } from './homes/underside.js'
import { unfinished } from './homes/unfinished.js'

// What the old road is missing, and what has become of the places. The great holes lie at the squares of
// `src/lands/squares/list.js`; what belongs to each landmark is in `homes/`, a file for each.
export const holes = [
  overflow,
  greatHole({ art: 'thumbnail' }),
  thumbnail,
  greatHole({ art: 'seam' }),
  seam,
  still,
  unfinished,
  samehill,
  deadair,
  smallWest,
  smallMiddle,
  smallEast,
  underside,
]
