import { backdrop } from '../kit/behind/index.js'
import { actors, front, layers, ownAir } from './behind.js'
import { finds, lantern } from './finds.js'
import { furniture } from './furniture.js'
import { look } from './look/index.js'
import { panes } from './look/panes.js'
import { drums, passages } from './passages.js'
import { music } from './music.js'
import { mottAndMin } from './people.js'
import { first } from './puzzles/first.js'
import { stillness } from './quiet.js'
import { shed } from './parts/turntable.js'
import { second } from './puzzles/second.js'
import { rooms } from './rooms/index.js'

// A mountain that is a clock, seen from the inside. One swing of its pendulum takes four seconds, and everything
// here does what it does on that beat, whether anybody is there or not.
const behind = backdrop({ layers, actors: [...actors, lantern], front })

export default {
  id: 'clockwork',
  at: [6320, -316],
  rooms,
  look: {
    ...look,
    backdrop: (ctx, scene) => ownAir(ctx, scene, () => behind.paint(ctx, scene)),
    front: behind.front,
  },
  things: [panes, furniture, passages, shed, stillness, first, second, mottAndMin, finds],
  music,
  // At which quarter the Parlour stands, on which visit the far wheel has lost its tooth, and how many buttons the tin
  // mouse has brought.
  fresh: { parlour: 1, toothAt: 0, buttons: 0 },
  ground: (land, w) => drums.forEach((one) => one.ground(land, w)),
  start: behind.start,
  step: behind.step,
}
