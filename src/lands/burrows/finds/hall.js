import { at } from '../../kit/place.js'
import * as life from '../../kit/parts/creatures/index.js'
import { note } from '../../kit/parts/notes/note.js'
import { ring } from '../../kit/parts/sockets/ring.js'
import { hole } from '../../kit/parts/squares/hole.js'
import { belt } from '../parts/belt.js'
import { nest } from '../parts/nest.js'
import { plantBed } from '../parts/plantbed.js'
import { atHome } from '../parts/windowlife.js'

// What there is to find in the middle of everything, and in the store beside it.
const x = (col) => -3280 + 16 * col + 8
const y = (floor) => 644 + 16 * floor

const store = [
  // The square from the canopy makes the bed whole, and then it takes whatever it is given.
  at(25, 30, hole({ art: 'canopy-3', solid: true })),
  at(25, 29, plantBed({ id: 'planted', when: 'home:canopy-3' })),
]

const bridge = [
  // Secret 9. Nell mends this bridge, and the bridge keeps something for her.
  at(62, 29, belt()),
  at(
    62,
    29,
    note({ id: 'page:nell-1', lies: 'leaning', dx: 14, when: (w, it) => !!it.land.state.belt }),
  ),
  // For the cable: up to somebody's nest, and from there one sees who it is that knocks back.
  at(62, 22, ring({ id: 'nest-ring' })),
  at(63, 22, nest({ dx: 2 })),
]

const windows = [
  at(75, 27, atHome({ does: 'bottle', up: 92 })),
  at(75, 42, atHome({ does: 'curtain', up: 118 })),
  at(84, 42, atHome({ does: 'dark', up: 170, dx: -6 })),
  at(86, 42, atHome({ does: 'more', up: 92, dx: 0 })),
  at(76, 55, atHome({ does: 'kettle', up: 104 })),
  at(84, 55, atHome({ does: 'smaller', up: 138 })),
]

const hills = [
  // Whatever is left on this one comes up at the foot of the hall, on the other side of the root.
  at(104, 27, life.mole({ id: 'hill', holes: [[x(50) - x(104), y(56) - y(28)]] })),
  at(156, 91, life.mole({ id: 'lunch-hill', holes: [] })),
]

export const hall = [store, bridge, windows, hills]
