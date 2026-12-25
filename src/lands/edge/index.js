import { backdrop } from '../kit/behind/index.js'
import { actors, layers, ownCountry } from './behind.js'
import { far, keepStones } from './far.js'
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
  things: [far, slabs, passages, puzzles, people],
  // Which of her stones hang in the bridge, a letter each.
  fresh: { hung: '' },
  // It is always evening here, until somebody lets the stars down.
  sky: (w) => (w.hour() >= 22 || w.hour() < 5 ? null : evening),
  start: behind.start,
  step(land, w, dt) {
    behind.step(land, w, dt)
    keepStones(land, w)
  },
}

const evening = { hour: 18.4, fog: 0, rain: 0, snow: 0 }
