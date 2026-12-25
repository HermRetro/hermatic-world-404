import { at } from '../../kit/place.js'
import { done } from '../../kit/parts/finds/done.js'
import { chair } from '../../kit/parts/loads/chair.js'
import { spring } from '../../kit/parts/movers/spring.js'
import { cog } from '../parts/cog.js'
import { jack } from '../parts/jack.js'
import { pin } from '../parts/pin.js'
import { teacup, teapot } from '../parts/teathings.js'
import { train, wayOf } from '../parts/train.js'

// Puzzle 6: the room turns to the right, for as long as one likes, and the fellow in the cupboard goes round with it.
// One wheel more in its train and it turns to the left.

/** Which way the room goes when somebody pulls: 1, -1, or 0 while its train stands. */
export function parlourWay(land) {
  const wheels = land.things.find((one) => one.name === 'parlour-train')
  return wheels?.wheels ? wayOf(wheels, 'shaft') : 1
}

// Beside Mott's mattress, on which he has come down.
const settled = [6320 + 16 * 55 + 8, -316 + 16 * 72]

const parlourTrain = train({
  id: 'parlour-train',
  h: 70,
  plan: [
    [0, 50, 16, { way: 1, tone: 'wood' }],
    [64, 50, 16, { name: 'shaft', tone: 'wood' }],
  ],
  ends: 'shaft',
  plate: [94, 72],
  bars: [
    [0, 50, 0, 80],
    [64, 50, 100, 50],
    [-10, 80, 106, 80],
  ],
  works(it, w) {
    if (w.kept(it)) return
    const fellow = (it.fellow ??= it.land.things.find((one) => one.name === 'jack'))
    if (!fellow.caged) done(w, it, { x: fellow.x, y: fellow.y - 8, sets: 'jack' })
  },
})

export const leftHanded = [
  at(43, 51, parlourTrain),
  at(45, 51, pin({ id: 'pin-k', up: 50 })),
  at(44, 51, pin({ id: 'low-1', up: 22 })),
  at(46, 51, pin({ id: 'low-2', up: 22 })),
  at(45, 51, cog({ id: 'wheel-k', hangs: 'pin-k' })),
  // As the drawing of the room has him, quarter by quarter.
  at(
    60,
    46,
    jack({
      id: 'jack',
      free: true,
      settled,
      pocket: [
        [56, 49],
        [60, 46],
        [63, 50],
        [59, 53],
      ],
    }),
  ),
  // The tea things. The corners in which they stand are floor in every quarter.
  at(63, 55, { ...chair({ left: true }), id: 'chair' }),
  at(62, 55, teapot({ id: 'teapot', dx: 2 })),
  at(56, 55, teacup({ id: 'cup-1', dx: -3 }), teacup({ id: 'cup-2', dx: 6, pitch: 1.12 })),
  at(63, 55, teacup({ id: 'cup-3', dx: 10, pitch: 0.9 })),
  at(
    59,
    71,
    spring({
      id: 'mattress',
      style: 'mattress',
      power: 4,
      dx: 8,
      // Things do not stay on it.
      then(w, it, body) {
        if (body !== w.hero) body.vx = (body.x < it.x ? -1 : 1) * 80
        // Mott has seen it, and has something to say.
        else it.land.state.fell = w.time
      },
    }),
  ),
]
