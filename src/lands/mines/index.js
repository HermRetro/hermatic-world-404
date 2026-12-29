import { withBackdrop } from '../kit/behind/index.js'
import { animals } from './animals.js'
import { behind } from './behind.js'
import { finds } from './finds.js'
import { furniture } from './furniture.js'
import { look } from './look.js'
import { passages } from './passages.js'
import { inside } from './parts/heart.js'
import { people } from './people.js'
import { puzzles } from './puzzles/index.js'
import { secrets } from './secrets.js'
import { shift } from './shift.js'
import { music, sound, voices } from './sound.js'
import { trifles } from './trifles.js'
import above from './rooms/above.js'
import choir from './rooms/choir.js'
import heart from './rooms/heart.js'
import quiet from './rooms/quiet.js'

const [left, top] = [5040, 1284]

// The felt. No sound begins in it, gets into it or out of it.
const deaf = (x, y) => x > left + 19 * 16 && x < left + 34 * 16 && y > top + 60 * 16 && y < top + 66 * 16

// A mine in which sound is slower than she is.
export default withBackdrop(
  {
    id: 'mines',
    at: [left, top],
    rooms: [...above, ...heart, ...choir, ...quiet],
    look,
    sound,
    music,
    things: [passages, furniture, people, shift, animals, puzzles, finds, secrets, trifles, voices],
    natural: new Set([1, 4, 5]),
    hears: { speed: 160, wet: 480, rings: 28, deaf },
    steps: true,
    // How the points of the Round lie.
    fresh: { points: 0, first: '', firstVisit: 0, bumped: 0, sawWatch:false },
    ground(land, w) {
      if (w.on(land, 'heart')) open(land, w)
    },
    step(land, w) {
      if (!land.state.open && !land.state.parting && w.on(land, 'heart')) open(land, w)
    },
  },
  behind,
)

/** The front of the heart parts, and what was rock behind it is a room. */
function open(land, w) {
  land.state.open = w.plane.put(land, inside)
}
