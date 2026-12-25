import { drift, tint } from '../../kit/paint/raster.js'
import { eye } from './places.js'

// The round window lies behind the Drowned Stair, whose flight goes across it.
const glass = ['#0b1f2c', '#0f2f3a', '#164650', '#1f6068'].map((one) => tint(one))
const brass = ['#3a2530', '#6d3945', '#a85c50', '#ed965b', '#ffcc87'].map((one) => tint(one))
const seam = tint('#0a1524')

/** The colour of the window at a place in the world, or 0 beside it. */
export function windowAt(x, y) {
  const [u, v] = [x - eye.x, y - eye.y]
  if (Math.abs(u) > eye.ring || Math.abs(v) > eye.ring) return 0
  const r = Math.hypot(u, v)
  if (r > eye.ring) return 0
  if (r > eye.r) {
    if (r > eye.ring - 1 || r < eye.r + 1) return seam
    // Lit from above, with a bolt every eighth of the way round.
    const turn = (Math.atan2(v, u) / Math.PI) * 8
    if (Math.abs(turn - Math.round(turn)) < 0.07 && Math.abs(r - eye.r - 5) < 2) return brass[4]
    return brass[v < -30 ? 3 : v < 40 ? 2 : 1]
  }
  // Four ribs, a small ring where they meet.
  const near = Math.min(Math.abs(u), Math.abs(v))
  const hub = Math.abs(r - 22)
  if (near < 3 && r > 20) return near < 1 ? brass[2] : brass[1]
  if (hub < 3) return hub < 1 ? brass[2] : brass[1]
  // Light falls through in slanting bands.
  const band = (u + v * 0.6 + 400) % 74
  const level =
    drift(x * 0.02, y * 0.03, 8) * 2 + (v < -20 ? 1 : 0) + (band < 9 || (band > 14 && band < 17) ? 1 : 0)
  return glass[Math.min(3, Math.floor(level))]
}
