import { still } from '../../kit/paint/decor.js'
import { lying, standing } from '../furniture/wood.js'

// The step under the hole in the floor of the ticket cabin. It carries her only while the lake is away: whoever
// swims out of the hole would come to stand on it with her head still between the boards, and never get out.
const [wide, tall] = [34, 17]
const drawing = still(wide, tall, (b, w, h) => {
  for (const x of [5, w - 9]) standing(b, x, 3, h - 3, 4)
  lying(b, 1, 1, w - 2, 5)
})
const carries = (it, w) => w.hero?.old || w.on(it.land, 'low')

export const bench = {
  id: 'cabin-bench',
  w: 32,
  h: 16,
  free: true,
  kind: {
    layer: -1,
    box: (it, w) =>
      carries(it, w)
        ? { left: it.x - 16, right: it.x + 16, top: it.y - 16, bottom: it.y - 8, ledge: true }
        : null,
    paint: (it, b) => drawing(b.ctx, Math.round(it.x), Math.round(it.y)),
  },
}
