import { withBackdrop } from '../kit/behind/index.js'
import { answers } from './answers/index.js'
import { behind } from './behind.js'
import { finds } from './finds.js'
import { furniture } from './furniture.js'
import { look } from './look.js'
import { never } from './parts/bell.js'
import { startFall, stepFall } from './parts/fall.js'
import { putBack } from './parts/hers.js'
import { standing } from './parts/then.js'
import { atItsTime } from './parts/tram.js'
import { residents } from './people.js'
import { passages } from './passages.js'
import { first } from './puzzles/first.js'
import { second } from './puzzles/second.js'
import { rooms } from './rooms/index.js'
import { tower } from './tower/index.js'
import { firstVisit } from './tower/times.js'

const x = (col) => 7600 + 16 * col
const y = (row) => 1284 + 16 * row

// A tower that hangs in the air in the middle of falling down. It falls while she walks and rises while she sits.
export default withBackdrop(
  {
    id: 'still',
    at: [7600, 1284],
    rooms,
    look,
    // It has no tune of its own. What there is of music is one slow chord that belongs to T, see parts/score.js.
    sound: { like: 'still', air: {}, steps: { 1: 'stone', 2: 'stone', 3: 'wood', 6: 'stone' } },
    things: [tower, residents, passages, furniture, first, second, finds, answers, standing()],
    // T, the turns on the Regulator's spring, where what is hers lies, and when she last rang the bell.
    fresh: { t: firstVisit, turns: 0, hers: '', rung: never },
    start(land, w) {
      startFall(land, w)
      putBack(land)
    },
    beat: atItsTime,
    step: stepFall,
    // The deck chair on the Needle is as good as any chair.
    seats: [[x(88), x(93), y(53)]],
    // Always the same low sun. What rains here is the land's own rain.
    sky: () => evening,
  },
  behind,
)

const evening = { hour: 18.6, fog: 0, rain: 0, snow: 0, wind: 0 }
