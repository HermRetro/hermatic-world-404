import { withBackdrop } from '../kit/behind/index.js'
import { layers } from './behind.js'
import { boughs } from './boughs.js'
import { dark } from './dark.js'
import { furniture } from './furniture.js'
import { lights } from './lights.js'
import { look } from './look/index.js'
import { flight } from './parts/flight.js'
import { hems } from './parts/hem.js'
import { hill } from './parts/hill.js'
import { relay } from './parts/keeps.js'
import { passages } from './passages.js'
import { fresh, puzzles } from './puzzles/index.js'
import { rooms } from './rooms/index.js'
import { winds } from './winds.js'

const canopy = {
  id: 'canopy',
  at: [-4560, -1596],
  // Bark, moss, leaves and needles roll. Boards and the nest keep their edges.
  natural: new Set([1, 4, 5, 6]),
  rooms,
  look,
  dark,
  fresh,
  start: relay,
  things: [boughs, hill(), passages, furniture, lights, hems, winds, puzzles],
}

// Seen from everywhere over the crowns.
const top = { left: -4560, top: -2200, right: -4560 + 200 * 16, bottom: -1596 + 20 * 16 }
const actors = [flight({ id: 'great-flight', on: 'crowns', when: 'flown', rooms: top })]

export default withBackdrop(canopy, { layers, actors })
