import { cream, ink, peach } from '../../../art/brush.js'
import { still } from '../../kit/paint/decor.js'

// The best chair in the Dining Car. It stands with its back to the wall, as Miss Marten likes it, and there is a
// hole in it right beside the brass button.
const chair = still(54, 48, ({ d, disk }, w, h) => {
  // A high back with ears, buttoned.
  d(ink, 7, 2, w - 14, h - 8)
  disk(ink, 13, 8, 7, 7)
  disk(ink, w - 14, 8, 7, 7)
  d('#5a3158', 8, 3, w - 16, h - 10)
  disk('#5a3158', 13, 8, 6, 6)
  disk('#5a3158', w - 14, 8, 6, 6)
  d('#9f514b', 9, 2, w - 18, 1)
  for (const [x, y] of [
    [16, 12],
    [w - 18, 12],
    [w / 2, 8],
  ]) {
    d('#41234b', x - 1, y - 1, 4, 4)
    d('#ffcc87', x, y, 2, 2)
  }
  // Arms, seat, feet.
  for (const x of [1, w - 13]) {
    d(ink, x, h - 25, 12, 21)
    d('#7a4260', x + 1, h - 24, 10, 19)
    d('#c57351', x + 1, h - 24, 10, 2)
    d(peach, x + 4, h - 20, 3, 1)
  }
  d(ink, 11, h - 17, w - 22, 13)
  d('#7a4260', 12, h - 16, w - 24, 11)
  d('#c57351', 12, h - 16, w - 24, 2)
  for (let x = 13; x < w - 12; x += 4) d('#d4a27c', x, h - 5, 2, 3)
  for (const x of [4, w - 9]) {
    d(ink, x, h - 4, 5, 4)
    d(cream, x + 1, h - 3, 1, 1)
  }
})

const kind = {
  layer: -5,
  box: (it) => ({ left: it.x - 16, right: it.x + 16, top: it.y - 17, bottom: it.y - 13, ledge: true }),
  paint: (it, b) => chair(b.ctx, it.x, it.y),
}

export const armchair = (more = {}) => ({
  kind,
  id: 'plum-chair',
  era: 'now',
  w: 54,
  h: 48,
  free: true,
  ...more,
})
