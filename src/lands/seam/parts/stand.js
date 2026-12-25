import { still } from '../../kit/paint/decor.js'
import { ink, paper, plaster, wood } from '../look/tones.js'

// A stand for something precious, with a velvet top. It is the same in the glass case and in the castle.
const draw = still(30, 32, ({ d }, w, h) => {
  d(ink, 2, h - 5, 26, 5)
  d(wood.face, 3, h - 4, 24, 3)
  d(wood.light, 3, h - 4, 24)
  d(ink, 8, 6, 14, h - 10)
  d(plaster[1], 9, 6, 12, h - 11)
  d(plaster[2], 9, 6, 4, h - 11)
  d(plaster[0], 18, 6, 3, h - 11)
  d(ink, 3, 1, 24, 6)
  d('#7a3a52', 4, 2, 22, 4)
  d('#a4566a', 4, 2, 22)
  // Its card, with something on it nobody can read from here.
  d(paper.face, 11, 13, 8, 6)
  d(ink, 12, 15, 5)
  d(ink, 12, 17, 3)
})

const kind = {
  layer: -1,
  // Only its top holds anything: a fish that wakes up on it must get off again.
  floor: (it, x) => (Math.abs(x - it.x) < 12 ? it.y - it.h : null),
  paint: (it, b) => draw(b.ctx, it.x, it.y),
}
export const stand = (options) => ({ kind, w: 24, h: 30, ...options })
