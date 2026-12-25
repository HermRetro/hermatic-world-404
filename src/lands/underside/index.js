import { withBackdrop } from '../kit/behind/index.js'
import { behind } from './behind.js'
import { furniture } from './furniture.js'
import { look } from './look.js'
import { passages } from './passages.js'
import { puzzles } from './puzzles/index.js'
import { stonesIn, enough } from './parts/ballast.js'
import { rooms } from './rooms/index.js'

// The pillar between the Plughole and the wood stands open for good once its keystone is in its place.
const arch = { at: [36, 9], map: ['...', '...', '...'] }

// The sky under the world. For the water here the middle is down, so every pond is a way through the ground,
// and whoever comes out of it at its other side walks where others have their ceiling.
export default withBackdrop(
  {
    id: 'underside',
    at: [1200, 2564],
    rooms,
    look,
    things: [passages, furniture, puzzles],
    // Which of the heavy stones lie in the basket, one bit for each.
    fresh: { stones: 0 },
    ground(land, w) {
      // Two of them keep the moon up by themselves.
      land.state.hoist = stonesIn(land) >= enough ? 1 : 0
      if (w.found.has('home:underside-1')) w.plane.put(land, arch)
    },
    step(land, w) {
      const h = w.hero
      if (!land.state.arch && w.found.has('home:underside-1')) land.state.arch = w.plane.put(land, arch)
      // Turned over is something one is here and nowhere else.
      if (h.turned && !h.ride && w.landOf(h.x, h.y) !== land) w.turn(h, false)
    },
  },
  behind,
)
