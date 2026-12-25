import { withBackdrop } from '../kit/behind/index.js'
import { actors, front, layers } from './behind.js'
import { boughs } from './boughs.js'
import { dark } from './dark.js'
import { finds } from './finds.js'
import { furniture } from './furniture.js'
import { life } from './life/index.js'
import { lights } from './lights.js'
import { look } from './look/index.js'
import { hems } from './parts/hem.js'
import { hill } from './parts/hill.js'
import { relay } from './parts/keeps.js'
import { passages } from './passages.js'
import { people } from './people.js'
import { fresh, puzzles } from './puzzles/index.js'
import { rooms } from './rooms/index.js'
import { music, sounds, voiced } from './sound.js'
import { winds } from './winds.js'

const canopy = {
  id: 'canopy',
  at: [-4560, -1596],
  // Bark, moss, leaves and needles roll. Boards and the nest keep their edges.
  natural: new Set([1, 4, 5, 6]),
  rooms: rooms.map(voiced),
  // Only the wind that carries her umbrella.
  sound: { wind: 0 },
  music,
  look,
  dark,
  fresh,
  start: relay,
  things: [
    boughs,
    hill(),
    passages,
    furniture,
    lights,
    sounds,
    hems,
    winds,
    puzzles,
    finds,
    people,
    life,
  ],
}

export default withBackdrop(canopy, { layers, actors, front })
