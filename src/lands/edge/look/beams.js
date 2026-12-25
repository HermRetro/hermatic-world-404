import { drift } from '../../kit/paint/raster.js'

// Where the evening comes into the hall: through two holes in the wall, slanting, in long threads of dust.
const [left, top] = [605 * 16, -74 * 16]
// The middle of each hole, half its height, and how far its light reaches.
const holes = [
  { x: 71 * 16, y: 43 * 16, half: 15, far: 250 },
  { x: 69 * 16, y: 50 * 16, half: 15, far: 190 },
]
const slope = 0.62
const light = '#ffcc87'

/** Only on the walls: what stands before them stands in its own light. */
export function beams(b, s, k) {
  const [x0, y0] = [s.x - 8 - left, s.y - top]
  if (s.flags & (k.solid | k.air)) return
  for (const { x, y, half, far } of holes) {
    if (x0 > x || x0 < x - far - 16 || Math.abs(y0 + 8 - y - (x - x0 - 8) * slope) > half + 26) continue
    for (let v = 0; v < 16; v++)
      for (let u = 0; u < 16; u += 2) {
        const away = x - x0 - u
        const off = y0 + v - y - away * slope
        // It widens a little, and tears into threads towards its end.
        const wide = half + away * 0.05
        if (away < 30 || Math.abs(off) > wide) continue
        const thread = drift(off * 0.22, away * 0.006, 33)
        const strong = (1 - away / far) * (0.55 + thread)
        if (strong > 0.62) b.d(light + '30', s.x - 8 + u, s.y + v, 2)
        else if (strong > 0.36) b.d(light + '1c', s.x - 8 + u, s.y + v, 2)
      }
  }
}
