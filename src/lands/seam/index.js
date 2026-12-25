import { behind } from './behind.js'
import { lights } from './lights.js'
import { look } from './look.js'
import { passages } from './passages.js'
import { second } from './puzzles/second.js'
import { swept } from './parts/cover.js'
import { first } from './puzzles/first.js'
import { fresh, keep, lay, otherSide, sideAt } from './parts/line.js'
import { hall } from './rooms/hall.js'
import { east } from './rooms/east.js'
import { returns } from './rooms/returns.js'
import { stacks } from './rooms/stacks.js'

// A library, and the sea that stands on its front desk. One upright line divides them through all storeys, and
// she can take hold of it and walk off with it. What stands west of the line is the page `now`, what stands
// east of it the page `wet`; in the Hem the line lies flat.
export default {
  id: 'seam',
  at: [3760, 2884],
  rooms: [returns, hall, stacks, east].flat(),
  // Where the line rests, how deep the sea hangs in the Hem, and which notch the lid of the tank stands in.
  fresh: { ...fresh, notch: 1, swept: false },
  page: sideAt,
  behind: otherSide,
  look: { ...look, backdrop: behind.paint, front: behind.front },
  things: [passages, lights, first, second],
  ground(land, w) {
    lay(land)
    if (land.kept.swept) swept(land, w)
  },
  start: behind.start,
  step(land, w, dt) {
    behind.step(land, w, dt)
    keep(land, w, dt)
  },
}
