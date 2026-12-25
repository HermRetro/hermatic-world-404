import { ink } from '../../../art/brush.js'
import { sprite } from '../../kit/parts/rides/art.js'
import { drift } from '../../kit/paint/raster.js'

// The mouths of the mine: faces that the rock has had for longer than anybody has been digging. They are
// modelled as heights and lit from above on the left, in flat tones.
const R = Math.round
const tones = ['#0a0e20', '#11172f', '#1a2140', '#262a4c', '#3a3656', '#605878', '#8d86a8']

const hill = (x, y, cx, cy, rx, ry, high) => {
  const far = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2
  return far < 1 ? high * Math.sqrt(1 - far) : 0
}
// All measures are shares of half its width and of its height: x from -1 to 1, y from 0 at the crown to 1.
function height(x, y) {
  const s = Math.abs(x)
  // The skull, the ridge of the brow, the lids, cheeks and a chin under the lip.
  let z = hill(x, y, 0, 0.52, 1.02, 0.62, 30)
  z += hill(s, y, 0.4, 0.27 + 0.05 * s, 0.46, 0.09, 13)
  z += hill(s, y, 0.43, 0.41, 0.24, 0.062, 8)
  z -= hill(s, y, 0.43, 0.36, 0.3, 0.05, 5)
  z += hill(s, y, 0.62, 0.57, 0.3, 0.13, 6)
  z += hill(x, y, 0, 0.42, 0.15, 0.2, 13)
  z += hill(x, y, 0, 0.56, 0.3, 0.085, 13)
  z += hill(x, y, 0, 0.71, 0.62, 0.052, 8)
  z += hill(x, y, 0, 0.86, 0.6, 0.075, 13)
  return z
}

/** A face `w` by `h` pixels with so many `grooves` in its lower lip. Its lips are open by a finger. */
export const face = (w, h, grooves) =>
  sprite(w, h, ({ d }) => {
    const at = (x, y) => height((x / w) * 2 - 1, y / h) + 3 * drift(x * 0.12, y * 0.12, 21)
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const [u, v] = [(x / w) * 2 - 1, y / h]
        const z = height(u, v)
        // It has no edge: towards the rim it is the wall again.
        const rim = (u / 0.98) ** 2 + ((v - 0.5) / 0.52) ** 2 + 0.16 * drift(x * 0.09, y * 0.09, 3)
        if (rim > 1.04) continue
        const light = at(x, y) - at(x + 1.4, y + 2.2)
        let n = 2.6 - light * 0.85 + z * 0.018 - (rim > 0.8 ? (rim - 0.8) * 6 : 0)
        n = Math.max(0, Math.min(6, R(n)))
        if (rim > 0.94 && (x + y) % 2) continue
        d(tones[n], x, y, 1, 1)
      }
    const [m, lids] = [w / 2, h * 0.445]
    for (const side of [-1, 1]) {
      // Eyes shut, each with a crease under it.
      for (let n = -R(w * 0.1); n <= w * 0.1; n++) {
        const sag = R(3 * (1 - (n / (w * 0.1)) ** 2))
        d(ink, m + side * w * 0.215 + n, lids + sag, 1, 2)
        if (n % 5 === 0) d(ink, m + side * w * 0.215 + n, lids + sag + 2, 1, 2)
      }
      d(ink, m + side * w * 0.07 - 2, h * 0.605, 4, 2)
    }
    // The gap between the lips, and in the lower one the grooves.
    for (let n = -R(w * 0.29); n <= w * 0.29; n++) {
      const u = n / (w * 0.29)
      const open = R(3 + 2.4 * (1 - u * u))
      d('#05070f', m + n, h * 0.765 - R(2 * u * u), 1, open)
    }
    const span = w * (grooves > 4 ? 0.5 : 0.2)
    for (let n = 0; n < grooves; n++) {
      const x = R(m - span / 2 + (grooves > 1 ? (span * n) / (grooves - 1) : 0))
      d(ink, x, h * 0.81, 2, h * 0.11)
      d('#605878', x + 2, h * 0.81, 1, h * 0.09)
    }
    // A beard of dripstone.
    for (let x = R(w * 0.22); x < w * 0.78; x += 5) {
      const long = h * (0.03 + 0.06 * drift(x * 0.2, 2, 8))
      for (let n = 0; n < long; n++)
        d(n < 3 ? '#3a3656' : '#262a4c', x, h * 0.935 + n, n < long / 2 ? 3 : 1, 1)
    }
  })
