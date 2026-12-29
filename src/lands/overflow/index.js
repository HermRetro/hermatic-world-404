import { withBackdrop } from '../kit/behind/index.js'
import { behind } from './behind.js'
import { furniture } from './furniture.js'
import { finds, lantern } from './finds.js'
import { look } from './look.js'
import { passages } from './passages.js'
import { people } from './people.js'
import { puzzles } from './puzzles/index.js'
import { rooms } from './rooms/index.js'
import { music, sound } from './sound.js'
import { small } from './small/index.js'
import { prints } from './texts.js'

// Two rooms are covered until their door opens: its signal, and a square of the room.
/** @type {[string, number, number][]} */
const shut = [
  ['map', 30, 25],
  ['nobody', 30, 75],
]

// A valley under the ground where everything arrives that has fallen anywhere. Each thing still does the
// one thing it was made for, to whatever happens to be next to it.
export default withBackdrop(
  {
    id: 'overflow',
    at: [-2640, 2564],
    rooms,
    look,
    sound,
    music,
    things: [passages, furniture, puzzles, people, finds, small],
    fresh: {
      word: prints.words.first,
      carbon: '',
      crumb: 1,
      sock: 2,
      thumb: 0,
      pinned: false,
      address: '',
      // The great counter, whether it is whole and counts people, and whether nobody has helped it down.
      counter: '000403',
      counts: false,
      gold: false,
      divided: false,
      // The saucer whose place the Window stands at.
      window: 6,
    },
    step(land, w) {
      for (const [signal, col, row] of shut) {
        const cover = land.veils.find((one) => one.cells.has(row * land.sheet.cols + col))
        if (cover.found || !w.on(land, signal)) continue
        cover.found = true
        w.found.add(cover.id)
      }
    },
    // Polished by what comes down it all day: nothing holds on the ramp, unless paper lies on it.
    grip: (x, y, w) =>
      !w.hero?.old && x > -688 && x < -404 && y > 3180 && y < 3372 && !w.found.has('overflow/ramp-paper')
        ? { grip: 0, slide: 300 }
        : null,
  },
  { ...behind, actors: [...behind.actors, lantern] },
)
