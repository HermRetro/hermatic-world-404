import { behind } from './behind.js'
import { finds } from './finds.js'
import { life } from './life.js'
import { lights } from './lights.js'
import { furniture } from './furniture.js'
import { look } from './look.js'
import { passages } from './passages.js'
import { folk } from './people.js'
import { second } from './puzzles/second.js'
import { boards } from './parts/outcast.js'
import { swept } from './parts/cover.js'
import { first } from './puzzles/first.js'
import { gulls } from './parts/gulls.js'
import { fresh, keep, lay, otherSide, sideAt } from './parts/line.js'
import { hall } from './rooms/hall.js'
import { east } from './rooms/east.js'
import { returns } from './rooms/returns.js'
import { stacks } from './rooms/stacks.js'
import { people } from './texts.js'
import { secrets } from './secrets.js'
import { aired, music, sound, sources } from './sound.js'
import { touch } from './touch.js'

// A library, and the sea that stands on its front desk. One upright line divides them through all storeys, and
// she can take hold of it and walk off with it. What stands west of the line is the page `now`, what stands
// east of it the page `wet`; in the Hem the line lies flat.
export default {
  id: 'seam',
  at: [3760, 2884],
  rooms: aired([returns, hall, stacks, east].flat()),
  sound,
  music,
  // Where the line rests, how deep the sea hangs in the Hem, and which notch the lid of the tank stands in.
  fresh: { ...fresh, notch: 1, swept: false },
  page: sideAt,
  behind: otherSide,
  look: { ...look, backdrop: behind.paint, front: behind.front },
  // What is said here is said by Etta.
  texts: people.etta,
  things: [
    passages,
    lights,
    first,
    second,
    furniture,
    gulls,
    folk,
    finds,
    secrets,
    life,
    touch,
    sources,
  ],
  ground(land, w) {
    lay(land)
    if (land.kept.swept) swept(land, w)
    if (w.on(land, 'home:seam-1')) boards(w, land)
  },
  start: behind.start,
  step(land, w, dt) {
    behind.step(land, w, dt)
    keep(land, w, dt)
  },
}
