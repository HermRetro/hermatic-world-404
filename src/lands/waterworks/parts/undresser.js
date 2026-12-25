import { ink } from '../../../art/brush.js'

// All one sees of him: two feet under the third half door, and beside them two shoes that are far too large.
const R = Math.round
const kind = {
  layer: -3,
  paint(it, { d }, w, t) {
    const [x, y] = [R(it.x), R(it.y)]
    const tap = !w.reduced && t % 5 > 4 ? R(Math.abs(Math.sin(t * 9))) : 0
    for (const [n, u] of [-8, 0].entries()) {
      d(ink, x + u - 1, y - 11, 5, 11)
      d('#fff3bb', x + u, y - 11, 3, 9)
      d(ink, x + u - 1, y - 4 - (n ? tap : 0), 8, 4)
      d('#fff3bb', x + u, y - 3 - (n ? tap : 0), 6, 2)
    }
    for (const u of [7, 12]) (d(ink, x + u, y - 4, 7, 4), d('#c57351', x + u + 1, y - 3, 5, 2))
  },
}
export const undresser = (more = {}) => ({ kind, id: 'undresser', w: 28, h: 30, era: 'then', ...more })
