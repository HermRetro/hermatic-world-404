import { withBackdrop } from '../kit/behind/index.js'
import { at } from '../kit/place.js'
import { behind } from './behind.js'
import { first, step } from './channels.js'
import { furniture } from './furniture.js'
import { look } from './look.js'
import { footprint } from './look/numerals.js'
import { effort } from './parts/effort.js'
import { keeper } from './parts/belongs.js'
import { lies } from './parts/runner.js'
import { passages } from './passages.js'
import { puzzles } from './puzzles/index.js'
import { rooms } from './rooms/index.js'

// The inside of a television that nobody has switched off. Ground is noise and air is noise: one sees the ground
// while one walks, and whatever lives while one stands. Four programmes run in the same halls.
export default withBackdrop(
  {
    id: 'deadair',
    at: [3120, -3516],
    rooms,
    look,
    // Where props were put down, see parts/belongs.js.
    fresh: { props: [] },
    things: [passages, furniture, puzzles, at(130, 95, effort(), keeper())],
    ground(land) {
      Object.assign(land.state, first)
    },
    page: (x, y, w, land) => land.state.shown,
    start: lies,
    step(land, w, dt) {
      step(land, w, dt)
      footprint(land, w)
    },
  },
  behind,
)
