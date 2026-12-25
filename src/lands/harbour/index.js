import { behind, feet, ownSky } from './behind.js'
import { lights } from './lights.js'
import { look } from './look/index.js'
import { passages } from './passages.js'
import { rooms } from './rooms/index.js'

export default {
  id: 'harbour',
  at: [1840, -1916],
  sinks: true,
  // Roofs and the dome of the glass house are pitched, so they are smoothed like rock.
  natural: new Set([1, 4, 5, 6]),
  rooms,
  look: {
    ...look,
    backdrop: (ctx, scene) => ownSky(ctx, scene, () => behind.paint(ctx, scene)),
    front(ctx, scene) {
      behind.front(ctx, scene)
      feet(ctx, scene)
    },
  },
  things: [passages, lights],
  start: behind.start,
  step: behind.step,
}
