import { backdrop } from '../kit/behind/index.js'
import { actors, layers, ownCountry } from './behind.js'
import { finds } from './finds.js'
import { life } from './life/index.js'
import { far, keepStones } from './far.js'
import { darkOf, nightfall, ownSky } from './look/evening.js'
import { look } from './look/index.js'
import { swimBefore, swimBehind } from './look/swim.js'
import { passages } from './passages.js'
import { people } from './people.js'
import { puzzles } from './puzzles/index.js'
import { rooms } from './rooms/index.js'
import { slabs } from './slabs.js'

const behind = backdrop({ layers, actors })

// Where the land stops. Some of the ground stays and some of it leaves, and past the last of it there is a
// white evening that goes on for ever.
export default {
  id: 'edge',
  at: [9680, -1180],
  rooms,
  // The needles go on below the lowest row.
  sinks: true,
  look: {
    ...look,
    backdrop: (ctx, scene) =>
      ownCountry(ctx, scene, () => {
        behind.paint(ctx, scene)
        swimBehind(ctx, scene)
      }),
    front(ctx, scene) {
      behind.front(ctx, scene)
      swimBefore(ctx, scene)
    },
  },
  things: [far, slabs, passages, puzzles, people, finds, life],
  // Which of her stones hang in the bridge, a letter each; how many have come over it to sit at the end of the
  // road, and on which of her visits the last of them came.
  fresh: { hung: '', guests: 0, came: 0 },
  // It is always evening here, until somebody lets the stars down.
  sky: ownSky,
  dark: darkOf,
  start: behind.start,
  step(land, w, dt) {
    nightfall(land, w, dt)
    behind.step(land, w, dt)
    keepStones(land, w)
  },
}
