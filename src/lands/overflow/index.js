import { withBackdrop } from '../kit/behind/index.js'
import { behind } from './behind.js'
import { furniture } from './furniture.js'
import { look } from './look.js'
import { passages } from './passages.js'
import { puzzles } from './puzzles/index.js'
import { rooms } from './rooms/index.js'
import { prints } from './texts.js'

// Until it has been told otherwise the piece of lake lies in its cradle, not on the cliff it leaves from.
const cradle = { x: -760, y: 3492 }
function lake(land, w) {
  const it = land.things.find((one) => one.name === 'big')
  if (it.trip || it.done) return
  const free = w.on(land, 'free')
  it.x = free ? it.homeX : cradle.x
  it.y = (free ? it.homeY : cradle.y) - hover
}
const hover = 10

// A valley under the ground where everything arrives that has fallen anywhere. Each thing still does the
// one thing it was made for, to whatever happens to be next to it.
export default withBackdrop(
  {
    id: 'overflow',
    at: [-2640, 2564],
    rooms,
    look,
    things: [passages, furniture, puzzles],
    fresh: { word: prints.words.first, crumb: 1, sock: 2, thumb: 0 },
    // Polished by what comes down it all day: nothing holds on the ramp.
    grip: (x, y) => (x > -688 && x < -404 && y > 3180 && y < 3372 ? { grip: 0, slide: 300 } : null),
    start: lake,
    step: lake,
  },
  behind,
)
