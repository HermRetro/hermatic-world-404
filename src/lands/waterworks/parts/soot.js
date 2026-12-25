import { ink } from '../../../art/brush.js'
import { still } from '../../kit/paint/decor.js'

// Over the cold stove its pipe goes up into the case of the organ. Around a place where nobody has cleaned, the soot
// has kept the shape of a sitting cat.
const [wide, tall] = [40, 78]
const pipe = still(wide, tall, ({ d, disk }, w, h) => {
  d(ink, 4, 8, 12, h - 28)
  d('#2c3f56', 5, 9, 10, h - 30)
  d('#6d8799', 6, 9, 2, h - 30)
  for (const v of [18, 44]) (d(ink, 2, v, 16, 5), d('#42596f', 3, v + 1, 14, 3))
  d(ink, 4, 2, 26, 11)
  d('#2c3f56', 5, 3, 24, 9)
  d('#6d8799', 5, 4, 24, 2)
  // Grey round it, and clean where the cat has always sat.
  disk('#0d1828', 28, 40, 11, 15)
  disk('#5f7488', 28, 46, 6, 8)
  disk('#5f7488', 28, 35, 5, 4)
  for (const u of [23, 30]) d('#5f7488', u, 28, 3, 5)
  d('#5f7488', 33, 50, 6, 3)
})
const kind = {
  layer: -4,
  paint: (it, b) => pipe(b.ctx, Math.round(it.x) + 6, Math.round(it.y) - 14),
}
export const soot = (more = {}) => ({ kind, w: wide, h: tall, ...more })
