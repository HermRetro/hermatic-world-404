import * as far from '../kit/behind/index.js'
import { farBoat } from './parts/farboat.js'
import { px, py } from './look/places.js'
import { lower } from './secrets/lower.js'
import { nave } from './secrets/nave.js'
import { upper } from './secrets/upper.js'

// Everything there is to find that is no puzzle: loose squares and their holes, the whistle, the other girl, the
// secrets. Tools and pages lie with their puzzles.
export const finds = [upper, nave, lower]

/** Who shows something from far behind the picture: the lantern, and once in a game the great pale arrow. */
export const strangers = [
  farBoat({
    on: 'nave',
    up: 74,
    x: px(146),
    id: 'lantern:waterworks',
    from: { x: px(153) + 8, y: py(36) },
    // The middle of the Nave, where the big one comes up.
    hint: { x: px(108), y: py(37) },
  }),
  far.cursor({ on: 'arches', hint: { x: px(142), y: py(52) }, sets: 'cursor' }),
]
