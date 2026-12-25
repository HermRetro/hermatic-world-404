import { withBackdrop } from '../kit/behind/index.js'
import { behind } from './behind.js'
import { furniture } from './furniture.js'
import { look } from './look.js'
import { passages } from './passages.js'
import { first } from './puzzles/first.js'
import { second } from './puzzles/second.js'
import { rooms } from './rooms/index.js'
import { water } from './water.js'
import { fresh } from './waters.js'

// A bath house under the lake that owns five marks of water. Whatever is let out of one room comes up in
// another.
export default withBackdrop(
  {
    id: 'waterworks',
    at: [-720, 964],
    rooms,
    look,
    fresh,
    things: [water, passages, furniture, first, second],
  },
  behind,
)
