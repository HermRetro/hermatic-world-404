import { drift } from '../../kit/paint/raster.js'
import { ink } from '../../../art/brush.js'

// Where a wall behind her ends and the open sky begins, nothing runs along the squares: rock breaks off ragged,
// and what has been built ends in a post.
const css = (n) => `rgb(${n & 255},${(n >> 8) & 255},${(n >> 16) & 255})`
const near = [-2, -1, 0, 1, 2]
/** @type {[number, number][]} */
const around = near.flatMap((dr) => near.map((dc) => /** @type {[number, number]} */ ([dc, dr])))

/** How far a pixel of the middle square is from the nearest of some others. What lies below it counts as further
 * off with `rise`: rock crumbles sideways and down, it does not stand up in the air. */
const away = (u, v, squares, rise = 1) => {
  let least = 60
  for (const [dc, dr] of squares) {
    const x = Math.max(dc * 16 - u, 0, u - dc * 16 - 15)
    const y = Math.max((dr * 16 - v) * rise, 0, v - dr * 16 - 15)
    least = Math.min(least, Math.hypot(x, y))
  }
  return least
}

const post = (b, x, y) => {
  b.d(ink, x - 5, y, 10, 16)
  b.d('#6d3945', x - 4, y, 8, 16)
  b.d('#9f514b', x - 4, y, 4, 16)
  b.d('#ed965b', x - 4, y, 1, 16)
}

/** `wallAt(col, row)` says what stands behind a square of the world, and whether somebody has built it. */
export function brinks({ wallAt }) {
  function pass(b, s, k) {
    if (!(s.flags & k.air)) return
    const beside = ([dc, dr]) => s.open(dc, dr) && !s.is(dc, dr, k.air)
    const walls = around.filter(beside)
    if (!walls.some(([dc, dr]) => Math.abs(dc) < 2 && Math.abs(dr) < 2)) return
    const built = ([dc, dr]) => wallAt(s.col + dc, s.row + dr).built
    for (const side of [-1, 1]) if (beside([side, 0]) && built([side, 0])) post(b, s.x + side * 8, s.y)
    const loose = walls.filter((one) => !built(one))
    if (!loose.length) return
    const rock = around.filter(([dc, dr]) => !s.open(dc, dr))
    const [left, top] = [s.x - 8, s.y]
    const span = ([dc, dr]) => Math.hypot(dc, dr)
    const nearest = loose.reduce((a, c) => (span(a) <= span(c) ? a : c))
    const { wall } = wallAt(s.col + nearest[0], s.row + nearest[1])
    for (let v = 0; v < 16; v++)
      for (let u = 0; u < 16; u++) {
        const [x, y] = [left + u, top + v]
        const reach = 17 * drift(x * 0.08, y * 0.06, 91) + 2 * Math.sin(y * 0.4 + x * 0.2) - 1
        const far = away(u, v, loose, 3)
        if (far > reach + 1.5) continue
        b.d(far > reach ? '#6b7ba6' : css(wall.tone(x, y, away(u, v, rock))), x, y, 1, 1)
      }
  }
  pass.along = pass.across = 2
  return pass
}
