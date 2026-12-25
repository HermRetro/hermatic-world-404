import { withBackdrop } from '../kit/behind/index.js'
import { behind } from './behind.js'
import { animals } from './animals.js'
import { finds } from './finds.js'
import { folk } from './people.js'
import { furniture } from './furniture/index.js'
import { look } from './look.js'
import { passages } from './passages.js'
import { puzzles } from './puzzles/index.js'
import { rooms } from './rooms/index.js'
import { secrets } from './secrets.js'
import { clock, sound, voiced } from './sound.js'
import { touch } from './touch/index.js'

// A town that fell through the ground. Its houses lie as they landed and kept everything; on the old page its
// street still runs level from the gate to the post office.
export default withBackdrop(
  {
    id: 'undercroft',
    at: [2480, 964],
    rooms: voiced(rooms),
    sound,
    step: clock,
    look,
    // `round` is how many houses the round has got to, see puzzles/round.js. The others are visits: the one in which
    // she left a loaf at Number 9, brought the postman his letter and gave the lamp shop its pane. `soups` counts.
    fresh: { round: 0, soups: 0, loaf: 0, letter: 0, shop: 0 },
    things: [passages, furniture, puzzles, folk, finds, secrets, animals, touch],
  },
  behind,
)
