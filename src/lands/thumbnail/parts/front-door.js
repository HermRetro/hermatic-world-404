import { ink, cream } from '../../../art/brush.js'
import { still } from '../../kit/paint/decor.js'
import { waitFor, watchGap } from './crossing.js'

// What lies and hangs about Luz's front door. The door itself is a wall one brick thick, and a lamp opens it.
const R = Math.round

const mat = still(36, 8, ({ d }) => {
  d(ink, 0, 2, 36, 6)
  d('#8a5a4a', 1, 3, 34, 4)
  d('#b98a5e', 1, 3, 34, 1)
  for (let u = 2; u < 34; u += 3) d('#6b4240', u, 5, 1, 2)
  // Worn through in the middle, and four dents where a chair has often stood.
  d('#c9a273', 12, 3, 12, 2)
  for (const u of [6, 9, 27, 30]) d('#4b2f3a', u, 3, 2, 2)
  for (let v = 2; v < 7; v += 2) for (const u of [0, 34]) d('#b98a5e', u, v, 2, 1)
})

// Soot of the kiln, on the back wall. It stops where the bricks begin as if it were cut off with a knife.
const soot = still(76, 60, ({ d }) => {
  for (let v = 0; v < 56; v += 2)
    for (let u = 0; u < 72; u += 2) {
      const far = u / 72 + Math.abs(v - 22) / 60
      const n = (u * 7 + v * 13 + ((u * v) % 11) * 5) % 29
      if (n / 29 > far * 1.35) d('#1a122a66', u, v, 2, 2)
    }
})

const steps = still(66, 3, ({ d }) => {
  for (let n = 0; n < 6; n++) d('#1a122a', n * 11 + (n % 2), n % 2, 5, 2)
})

const kind = {
  layer: -6,
  start: waitFor,
  step: watchGap,
  paint(it, b, w) {
    const [x, y] = [R(it.x), R(it.y)]
    const sharp = (u) => w.plane.pageAt(x + u, y - 20) === 'now'
    if (sharp(24)) soot(b.ctx, x + 46, y - 24)
    mat(b.ctx, x + 28, y + 2)
    // From now on there are sooty footprints on both sides of it, and small ones among them.
    if (!w.kept(it)) return
    steps(b.ctx, x + 2, y + 1)
    b.d(cream, x + 27, y - 1, 2, 1)
  },
}

/** Set down in the square of the wall itself. */
export const frontDoor = (options) => ({ kind, w: 16, h: 112, free: true, ...options })
