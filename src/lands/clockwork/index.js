import { backdrop } from '../kit/behind/index.js'
import { layers, ownAir } from './behind.js'
import { furniture } from './furniture.js'
import { look } from './look/index.js'
import { panes } from './look/panes.js'
import { drums, passages } from './passages.js'
import { first } from './puzzles/first.js'
import { stillness } from './quiet.js'
import { shed } from './parts/turntable.js'
import { second } from './puzzles/second.js'
import { rooms } from './rooms/index.js'

// A mountain that is a clock, seen from the inside. One swing of its pendulum takes four seconds, and everything
// here does what it does on that beat, whether anybody is there or not.
const behind = backdrop({ layers })

export default {
  id: 'clockwork',
  at: [6320, -316],
  rooms,
  look: {
    ...look,
    backdrop: (ctx, scene) => ownAir(ctx, scene, () => behind.paint(ctx, scene)),
    front: behind.front,
  },
  things: [panes, furniture, passages, shed, stillness, first, second],
  // At which quarter the Parlour stands.
  fresh: { parlour: 1 },
  ground: (land, w) => drums.forEach((one) => one.ground(land, w)),
  start: behind.start,
  step: behind.step,
}
