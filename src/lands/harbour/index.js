import { behind, beyond, feet, ownSky } from './behind.js'
import { lights } from './lights.js'
import { signs } from './masts.js'
import { look } from './look/index.js'
import { passages } from './passages.js'
import { swimmersWhite } from './parts/swimmer/swimmer.js'
import { puzzles1 } from './puzzles/first.js'
import { puzzles2 } from './puzzles/second.js'
import { rooms } from './rooms/index.js'
import { aired, heard } from './sound.js'
import { keepers } from './talk.js'

export default {
  id: 'harbour',
  at: [1840, -1916],
  sinks: true,
  // Roofs and the dome of the glass house are pitched, so they are smoothed like rock.
  natural: new Set([1, 4, 5, 6]),
  rooms: rooms.map(aired),
  // The weather that was asked for from the Crown and is up everywhere, and on which visit the ship arrived.
  fresh: { weather: '', arrived: 0 },
  look: {
    ...look,
    beyond,
    backdrop: ownSky,
    front(ctx, scene) {
      behind.front(ctx, scene)
      feet(ctx, scene)
      swimmersWhite(ctx, scene)
    },
  },
  things: [passages, lights, signs, puzzles1, puzzles2, heard],
  start: behind.start,
  step(land, w, dt) {
    behind.step(land, w, dt)
    keepers(land, w, dt)
  },
}
