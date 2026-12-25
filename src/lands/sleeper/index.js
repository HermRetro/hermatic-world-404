import { round } from './below/round.js'
import { backdrop, outside } from './country/view.js'
import { solids } from './country/solids.js'
import { fresh, stepLine } from './line.js'
import { lamps } from './lamps.js'
import { look } from './look/index.js'
import { belt } from './parts/belt.js'
import { gauge } from './parts/gauge.js'
import { holds } from './parts/holds.js'
import { portal } from './parts/portal.js'
import { under } from './parts/under.js'
import { passages } from './passages.js'
import { rooms } from './rooms/index.js'

const at = [6960, -2236]

// A night train that has never moved: it stands still in the sky, and the country is led past it.
export default {
  id: 'sleeper',
  at,
  rooms,
  look: { ...look, backdrop },
  fresh,
  things: [
    outside(at),
    solids(at),
    belt({ land: at }),
    round(at),
    under(at),
    gauge(at),
    portal(at),
    holds,
    lamps,
    passages,
  ],
  step: (land, w, dt) => stepLine(land, dt),
}
