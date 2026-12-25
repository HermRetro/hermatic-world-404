import { backdrop } from '../kit/behind/index.js'
import { layers, ownCountry } from './behind.js'
import { fogs } from './fog.js'
import { fresh, page, step } from './house.js'
import { lights } from './lights.js'
import { look } from './look/index.js'
import { onlyNow } from './now.js'
import { passages } from './passages.js'
import { firstKept, firstPuzzles } from './puzzles/index.js'
import { onBothPages, secondKept, secondPuzzles } from './puzzles/second.js'
import { inTheWater } from './parts/inthewater.js'
import { rooms } from './rooms/index.js'
import { waters } from './water.js'

const behind = backdrop({ layers })

export default {
  id: 'marsh',
  at: [-8400, -316],
  rooms,
  look: {
    ...look,
    backdrop: (ctx, scene) => ownCountry(ctx, scene, () => behind.paint(ctx, scene)),
    front: behind.front,
    screen: fogs,
  },
  things: [
    onlyNow([firstPuzzles, secondPuzzles, waters]),
    onBothPages,
    passages,
    lights,
    inTheWater(-8400 + 87 * 16, -316 + 30 * 16),
  ],
  fresh: { ...fresh, ...firstKept, ...secondKept },
  page,
  start: behind.start,
  step(land, w, dt) {
    behind.step(land, w, dt)
    step(land, w)
  },
}
