import { behind, ownCountry, watch } from './behind.js'
import { pale } from './behind/pale.js'
import { finds } from './finds.js'
import { fogs } from './fog.js'
import { furniture } from './furniture.js'
import { fresh, page, step } from './house.js'
import { lights } from './lights.js'
import { look } from './look/index.js'
import { onlyNow } from './now.js'
import { passages } from './passages.js'
import { people } from './people.js'
import { firstKept, firstPuzzles } from './puzzles/index.js'
import { secondKept, secondPuzzles } from './puzzles/second.js'
import { inTheWater } from './parts/inthewater.js'
import { rooms } from './rooms/index.js'
import { music, sound, withAirs } from './sound.js'
import { waters } from './water.js'

export default {
  id: 'marsh',
  at: [-8400, -316],
  rooms: withAirs(rooms),
  sound,
  music,
  look: {
    ...look,
    backdrop: (ctx, scene) => ownCountry(ctx, scene, () => behind.paint(ctx, scene)),
    front: behind.front,
    screen: fogs,
  },
  things: [
    onlyNow([firstPuzzles, secondPuzzles, waters, people, finds, furniture, pale]),
    passages,
    lights,
    inTheWater(-8400 + 87 * 16, -316 + 30 * 16),
  ],
  fresh: { ...fresh, ...firstKept, ...secondKept, rides: 0 },
  page,
  start: behind.start,
  step(land, w, dt) {
    watch(land)
    behind.step(land, w, dt)
    step(land, w)
  },
}
