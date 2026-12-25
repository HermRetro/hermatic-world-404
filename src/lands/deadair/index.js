import { withBackdrop } from '../kit/behind/index.js'
import { at } from '../kit/place.js'
import { behind } from './behind.js'
import { first, step } from './channels.js'
import { furniture } from './furniture.js'
import { look } from './look.js'
import { footprint } from './look/numerals.js'
import { effort } from './parts/effort.js'
import { passages } from './passages.js'
import { rooms } from './rooms/index.js'

// Until its rails are free the piece of the moon lies at the far end of its store.
const cradle = 3120 + 113 * 16
function moon(land, w) {
  const it = land.things.find((one) => one.name === 'big')
  if (!it.trip && !it.done) it.x = w.on(land, 'rail') ? it.homeX : cradle
}

// The inside of a television that nobody has switched off. Ground is noise and air is noise: one sees the ground
// while one walks, and whatever lives while one stands. Four programmes run in the same halls.
export default withBackdrop(
  {
    id: 'deadair',
    at: [3120, -3516],
    rooms,
    look,
    things: [passages, furniture, at(130, 95, effort())],
    ground(land) {
      Object.assign(land.state, first)
    },
    page: (x, y, w, land) => land.state.shown,
    start: moon,
    step(land, w, dt) {
      moon(land, w)
      step(land, w, dt)
      footprint(land, w)
    },
  },
  behind,
)
