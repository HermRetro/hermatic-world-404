import { seams } from '../kit/paint/edges.js'
import { growth } from '../kit/paint/fittings.js'
import { hanging } from './look/hanging.js'
import { pipes } from './look/inside.js'
import { materials } from './look/matter.js'
import { sunken } from './look/sunken.js'
import { chains, columns, frames, limed, treads } from './look/stone.js'
import { back } from './look/walls.js'

// A bath house under a lake: bottle green tiles and pale stone that gleam, brass, and light thrown up from
// water. Only the towels are soft, and only lamps are warm.
const natural = new Set([1, 4, 5])
export const look = {
  materials,
  back,
  air: false,
  passes: [
    // Rock and sand lie over the edge of whatever was built into them.
    seams({ over: (above, below) => natural.has(above) && !natural.has(below), edge: '#0a1222' }),
    pipes(),
    sunken(),
    columns(),
    limed(),
    frames(),
    treads(),
    chains(),
    hanging(),
    growth({
      spike: ['#0f1b30', '#2b6067'],
      spikes: 0.3,
      roots: 0,
      stones: 0,
      floor: (b, s) => {
        if (s.stuff !== 1 || s.chance() > 0.3) return
        for (let n = 0; n < 3; n++) {
          const u = Math.round(s.chance() * 14)
          b.d(n % 2 ? '#a9e6d2' : '#2f7f7a', s.x - 8 + u, s.floor(u) - 2 - s.chance() * 3, 1, 4)
        }
      },
    }),
  ],
  water: { skin: '#a5f3ee', glint: '#5fb7c6', shallow: '#2f7f97', deep: '#0e2c4a' },
}
