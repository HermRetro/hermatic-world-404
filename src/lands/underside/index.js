import { withBackdrop } from '../kit/behind/index.js'
import { behind } from './behind.js'
import { finds } from './finds.js'
import { furniture } from './furniture.js'
import { life } from './life/index.js'
import { look } from './look.js'
import { passages } from './passages.js'
import { puzzles } from './puzzles/index.js'
import { opened } from './puzzles/keystone.js'
import { stonesIn, enough } from './parts/ballast.js'
import { rooms } from './rooms/index.js'
import { heard, music, sound } from './sound.js'

// The sky under the world. For the water here the middle is down, so every pond is a way through the ground,
// and whoever comes out of it at its other side walks where others have their ceiling.
export default withBackdrop(
  {
    id: 'underside',
    at: [1200, 2564],
    rooms,
    look,
    sound,
    music,
    things: [passages, furniture, puzzles, finds, life, heard],
    // Which of the heavy stones lie in the basket, one bit for each; how many towers her castle has; and on which
    // visit the girl of the old page has waved to her.
    fresh: { stones: 0, towers: 0, waved: 0 },
    ground(land, w) {
      // Two of them keep the moon up by themselves.
      land.state.hoist = stonesIn(land) >= enough ? 1 : 0
      // The pillar between the Plughole and the wood stands open for good once its keystone is in its place.
      if (w.found.has('home:underside-1')) w.plane.put(land, opened)
    },
    step(land, w) {
      const h = w.hero
      // Turned over is something one is here and nowhere else.
      if (h.turned && !h.ride && w.landOf(h.x, h.y) !== land) w.turn(h, false)
    },
  },
  behind,
)
