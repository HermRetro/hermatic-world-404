import { passing } from '../../kit/behind/index.js'
import { speck } from '../../kit/paint/raster.js'
import { airs } from '../look/distance.js'

// Something goes along under the sea of leaves. The crowns bulge over it, lie down again behind it, and nothing
// ever looks out. It is about as long as a street.
const S = Math.sin
const half = 105

function bulge({ d, disk }, s, it) {
  const { body, shade, rim } = airs.sea
  const step = 1 - 0.18 * S(it.gone * 0.11) ** 2
  for (let rank = 0; rank < 2; rank++)
    for (let n = -5; n <= 5; n++) {
      const x = n * 19 + rank * 9
      const u = x / half
      const high = 44 * Math.max(0, 1 - u * u) * step * (1 + 0.25 * S(n * 1.7))
      const r = 17 + 8 * speck(n + 9, rank, 141)
      const y = 14 + rank * 15 - high
      disk(shade, x, y + 2, r + 1, r * 0.8)
      disk(rim, x - 1, y - 1, r, r * 0.8)
      disk(rank ? shade : body, x + 1, y + 1, r, r * 0.8)
      for (let m = 0; m < 4; m++)
        d(rim, x - r * 0.7 + m * 6, y - r * 0.3 + speck(n + 9, m, 142) * r * 0.6, 4, 1)
    }
  // Leaves that it has shaken off slide down its back.
  for (let n = 0; n < 12; n++) {
    const u = (it.gone * 0.02 + speck(n, 1, 143)) % 1
    d('#d48a59', -20 - u * 90, -34 + u * 52 + 4 * S(n), 3, 1)
  }
}

export const walker = (options) =>
  passing({
    paint: bulge,
    wide: half * 2,
    pace: 19,
    sits: 'stops',
    calls: 'bough',
    calling: 150,
    ...options,
  })
