import { drift } from '../../kit/paint/raster.js'
import { oldRoad, seam, sewnOn } from './relics.js'

// The two large finds in the chalk. Nobody has dug for them, and nobody up there knows what they are walking
// on. Under the home of the stranger lies somebody long and flat, with five round places along the back.
// Under the Lodger, where the shells should be, the shells have teeth, and they fit into each other.
const [left, top] = [605, -74]
const S = Math.sin
const mod = (a, b) => ((a % b) + b) % b

/** What of it lies at a spot, counted from its middle: 0 nothing, 1 bone, 2 the gap round a bone. */
function swimmer(u, across) {
  const v = across - 7 * S(u / 64)
  const far = Math.abs(v)
  // The head, blunt, with one eye.
  const skull = ((u + 178) / 25) ** 2 + (v / 15) ** 2
  if (skull < 1) {
    const eye = Math.hypot(u + 184, v + 4)
    if (eye < 5) return eye < 3 ? 2 : 1
    return skull > 0.72 || mod(u + far, 7) < 2 ? 1 : 0
  }
  for (let n = 0; n < 5; n++) {
    const r = Math.hypot(u + 104 - n * 46, v)
    if (r < 9) return r < 3.4 || (r > 5.4 && r < 7.6) ? 1 : 2
  }
  // The back, joint by joint, thinner and thinner to the end of the tail.
  const thick = u < 120 ? 3.4 : 3.4 * (1 - (u - 120) / 150)
  if (u > -156 && far < thick) return mod(u, 8) < 6 ? 1 : 2
  const part = (u + 152) / 292
  if (part <= 0 || part >= 1) return 0
  // Its wings: rays that sweep back, and a hem that waves.
  const wing = 62 * S(Math.PI * part ** 0.75) + 2.5 * S(u * 0.11)
  if (far > wing) return 0
  if (far > wing - 2) return mod(u, 9) < 7 ? 1 : 0
  return mod(u - far * 0.85, 11) < 2.2 && mod(far, 13) < 11 ? 1 : 0
}

const wheel = (cu, cv, size, teeth, turn) => (x, y) => {
  const [u, v] = [x - cu, y - cv]
  const r = Math.hypot(u, v)
  if (r > size + 4) return 0
  const angle = Math.atan2(v, u) / (2 * Math.PI) + turn
  if (r > size - 2) return mod(angle * teeth, 1) < 0.52 ? 1 : 0
  if (r > size - 9) return r > size - 4 || r < size - 7 ? 1 : 2
  if (r < 9) return r < 3 ? 2 : 1
  // The spokes are still ribs.
  const ribs = Math.round(size / 5)
  return mod(angle * ribs + r * 0.012, 1) < 0.24 ? 1 : 0
}
const wheels = [
  wheel(0, 0, 38, 16, 0),
  wheel(61, 38, 33, 14, 0.02),
  wheel(-54, 32, 24, 10, 0.03),
  wheel(121, 14, 27, 12, 0.01),
]
const works = (u, v) => wheels.reduce((found, one) => found || one(u, v), 0)

/** The middle of each, column and row, half its size in squares, what it is, and how much of it is gone.
 * @type {[number, number, number, number, (u: number, v: number) => number, number][]} */
const finds = [
  [57, 94, 17, 4, swimmer, 0.79],
  [18, 53, 11, 5, works, 0.7],
  [161, 52, 9, 7, oldRoad, 0.78],
  [210, 33, 4, 6, seam, 0.92],
  [209, 65, 3, 13, sewnOn, 0.92],
]

/** Whether something large lies here already. */
export const taken = ({ col, row }) =>
  finds.some(
    ([c, r, wide, high]) => Math.abs(col - left - c) <= wide + 2 && Math.abs(row - top - r) <= high + 2,
  )

const [pale, dark] = ['#a99bb0', '#645a7a']
export function bones(b, s, k) {
  const one = finds.find(
    ([c, r, wide, high]) => Math.abs(s.col - left - c) <= wide && Math.abs(s.row - top - r) <= high,
  )
  if (!one || !(s.flags & k.solid)) return
  const [c, r, , , draw, whole] = one
  const [du, dv] = [(s.col - left - c) * 16 - 8, (s.row - top - r) * 16 - 8]
  for (let v = 0; v < 16; v++)
    for (let u = 0; u < 16; u++) {
      const [x, y] = [s.x - 8 + u, s.y + v]
      const found = draw(du + u, dv + v)
      if (found && drift(x * 0.05, y * 0.06, 91) < whole) b.d(found === 1 ? pale : dark, x, y)
    }
}
