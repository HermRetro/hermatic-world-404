import { ink } from '../../../art/brush.js'

// The walls of Bram's house are glass: thin bars, a tint, and a slanting glint in a pane here and there.
const [left, top] = [115, -120]
const [x0, x1, y0, y1] = [166, 180, 13, 21]

export function glass(b, s, k) {
  const [col, row] = [s.col - left, s.row - top]
  if (col < x0 || col > x1 || row < y0 || row > y1 || !(s.flags & k.air)) return
  const [x, y] = [s.x - 8, s.y]
  b.d('#6fa9bd2e', x, y, 16, 16)
  const [u, v] = [col - x0, row - y0]
  if ((u + 2 * v) % 7 === 1) for (let n = 0; n < 11; n++) b.d('#dfe3da40', x + 12 - n, y + 2 + n, 3, 1)
  if (u % 3 === 0) {
    b.d(ink, x - 2, y, 4, 16)
    b.d('#2f7f97', x - 1, y, 2, 16)
  }
  if (v % 4 === 3) {
    b.d(ink, x, y + 1, 16, 4)
    b.d('#2f7f97', x, y + 2, 16, 2)
    b.d('#b9d3cf', x, y + 2, 16, 1)
  }
}
glass.along = glass.across = 0
