import { withBackdrop } from '../kit/behind/index.js'
import { layers } from './behind.js'
import { boughs } from './boughs.js'
import { dark } from './dark.js'
import { furniture } from './furniture.js'
import { lights } from './lights.js'
import { look } from './look/index.js'
import { hems } from './parts/hem.js'
import { hill } from './parts/hill.js'
import { passages } from './passages.js'
import { fresh, puzzles } from './puzzles/index.js'
import { rooms } from './rooms/index.js'

const canopy = {
  id: 'canopy',
  at: [-4560, -1596],
  // Bark, moss, leaves and needles roll. Boards and the nest keep their edges.
  natural: new Set([1, 4, 5, 6]),
  rooms,
  look,
  dark,
  fresh,
  things: [boughs, hill(), passages, furniture, lights, hems, puzzles],
}

export default withBackdrop(canopy, { layers })
