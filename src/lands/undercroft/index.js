import { withBackdrop } from '../kit/behind/index.js'
import { behind } from './behind.js'
import { furniture } from './furniture/index.js'
import { look } from './look.js'
import { passages } from './passages.js'
import { puzzles } from './puzzles/index.js'
import { rooms } from './rooms/index.js'

// A town that fell through the ground. Its houses lie as they landed and kept everything; on the old page its
// street still runs level from the gate to the post office.
export default withBackdrop(
  {
    id: 'undercroft',
    at: [2480, 964],
    rooms,
    look,
    // How many houses the round has got to, see puzzles/round.js.
    fresh: { round: 0 },
    things: [passages, furniture, puzzles],
  },
  behind,
)
