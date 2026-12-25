import { round } from './below/round.js'
import { behind } from './behind/index.js'
import { backdrop, beyond, outskirts } from './country/view.js'
import { solids } from './country/solids.js'
import { finds } from './finds/index.js'
import { furniture } from './furniture/index.js'
import { fresh, stepLine } from './line.js'
import { lamps } from './lamps.js'
import { look } from './look/index.js'
import { belt } from './parts/belt.js'
import { freight } from './parts/freight.js'
import { openLoft } from './parts/loft.js'
import { gauge } from './parts/gauge.js'
import { holds } from './parts/holds.js'
import { digOut } from './parts/hole.js'
import { clearGap } from './parts/jam.js'
import { joins } from './parts/joins.js'
import { portal } from './parts/portal.js'
import { rain } from './parts/rain.js'
import { roofer } from './parts/roofer.js'
import { thirteenth } from './parts/thirteenth.js'
import { under } from './parts/under.js'
import { wet } from './parts/wet.js'
import { passages } from './passages.js'
import { people } from './people/index.js'
import { arrival } from './puzzles/wanting.js'
import { departure } from './puzzles/whistle.js'
import { puzzles } from './puzzles/index.js'
import { rooms } from './rooms/index.js'
import { music } from './sound.js'
import { small } from './small/index.js'

const at = [6960, -2236]

// A night train that has never moved: it stands still in the sky, and the country is led past it.
export default {
  id: 'sleeper',
  at,
  rooms,
  music,
  look: { ...look, backdrop: backdrop(behind.far), beyond, front: behind.front },
  fresh,
  things: [
    outskirts(at),
    solids(at),
    freight(at, 21),
    belt({ land: at }),
    joins(at),
    round(at),
    under(at),
    rain(at),
    gauge(at),
    portal(at),
    holds,
    lamps,
    furniture,
    finds,
    small,
    passages,
    puzzles,
    arrival(at),
    departure(at),
    thirteenth(at),
    wet(at),
    roofer,
    people,
  ],
  // Neither snow nor rain gets this far up. What runs down the windows comes from a pipe.
  sky: () => ({ rain: 0, snow: 0, fog: 0 }),
  ground(land, w) {
    digOut(land, w)
    clearGap(land, w)
    openLoft(land, w)
  },
  start: behind.start,
  step(land, w, dt) {
    stepLine(land, dt)
    behind.step(land, w, dt)
    digOut(land, w)
    clearGap(land, w)
    openLoft(land, w)
  },
}
