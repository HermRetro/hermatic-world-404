import { withBackdrop } from '../kit/behind/index.js'
import { behind } from './behind.js'
import { finds } from './finds.js'
import { furniture } from './furniture.js'
import { block, corner, down } from './lattice.js'
import { life } from './life.js'
import { look } from './look.js'
import { shine } from './parts/bridge.js'
import { begin, page, settle, step } from './parts/focus.js'
import { gripOf } from './parts/glass.js'
import { mended } from './parts/secrets/mended.js'
import { ring } from './parts/stair.js'
import { passages } from './passages.js'
import { luz } from './people.js'
import { first } from './puzzles/first.js'
import { second } from './puzzles/second.js'
import { rooms } from './rooms/index.js'
import { secrets } from './secrets.js'
import { heard, music, sound } from './sound.js'

// Nothing is under the hill but air. Two squares before it ends the air gives her back.
const abyss = corner[1] + down * block - 32

function catchHer(land, w) {
  const h = w.hero
  if (h.y > abyss && !h.ride && w.plane.landAt(h.x, h.y - 8) === land) w.hurt(h, 'fall')
}

// A hill somebody drew very small. What is too small to be in the picture is not there, unless a lamp is.
export default withBackdrop(
  {
    id: 'thumbnail',
    at: corner,
    rooms,
    look,
    sound,
    music,
    things: [passages, furniture, heard, first, luz, second, finds, secrets, life],
    // The letters of the lamps that burn, what the moths sit on, whether Luz stands outside in the dark, and
    // which of the stamps have been compared, and on which visit the kettle came home.
    fresh: { lamps: 'acf', moths: 'lamp-a', luzOut: false, stamps: '', gnomeAt: 0 },
    ground(land, w) {
      begin(land)
      land.state.stair = { on: -1, lit: new Map() }
      mended(land, w)
    },
    start(land, w) {
      shine(land, w)
      settle(land, w)
    },
    step(land, w) {
      step(land, w)
      ring(land, w)
      catchHer(land, w)
    },
    page,
    behind: (name) => (name === 'now' ? 'then' : 'then-' + name),
    grip: gripOf,
  },
  behind,
)
