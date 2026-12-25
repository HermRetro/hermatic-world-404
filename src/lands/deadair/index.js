import { withBackdrop } from '../kit/behind/index.js'
import { at } from '../kit/place.js'
import { animals } from './animals.js'
import { hiss, music, sky, sound } from './air.js'
import { behind } from './behind.js'
import { first, step } from './channels.js'
import { furniture } from './furniture.js'
import { finds } from './finds.js'
import { look } from './look.js'
import { footprint } from './look/numerals.js'
import { effort } from './parts/effort.js'
import { keeper } from './parts/belongs.js'
import { lies } from './parts/runner.js'
import { passages } from './passages.js'
import { puzzles } from './puzzles/index.js'
import { rooms } from './rooms/index.js'
import { secrets } from './secrets/index.js'
import { toys } from './toys/index.js'

// The inside of a television that nobody has switched off. Ground is noise and air is noise: one sees the ground
// while one walks, and whatever lives while one stands. Four programmes run in the same halls.
export default withBackdrop(
  {
    id: 'deadair',
    at: [3120, -3516],
    rooms,
    look,
    sound,
    music,
    sky,
    // Where props were put down, see parts/belongs.js.
    // `brood` and `serial` are the visits on which the goose got the sun, and the mast began to send.
    fresh: { props: [], brood: 0, serial: 0 },
    things: [
      passages,
      furniture,
      puzzles,
      finds,
      secrets,
      animals,
      toys,
      at(130, 95, effort(), keeper()),
    ],
    ground(land) {
      Object.assign(land.state, first)
    },
    page: (x, y, w, land) => land.state.shown,
    start: lies,
    step(land, w, dt) {
      step(land, w, dt)
      footprint(land, w)
      hiss(land, w)
    },
  },
  behind,
)
