import { size, sill } from '../../kit/tiles.js'
import { speck, tint } from '../../kit/paint/raster.js'

// The casing of the great counter: cast brass, three squares high from its foot to its lip, fluted like an
// old till. The lip lies in the row given.
const tones = ['#fff3bb', '#ffcc87', '#c9875f', '#9f6550', '#6d3f4a', '#3b2440'].map((one) => tint(one))
const high = 48
const flute = [4, 3, 1, 1, 2, 2, 3, 4]

export function brass({ lip }) {
  return {
    soft: false,
    deep: '#3b2440',
    tone(x, y, up, down, side) {
      const v = y - sill - lip * size
      if (up === 0) return tones[0]
      if (side === 0 || down === 0) return tones[5]
      if (v < 4) return tones[1]
      if (v < 6) return tones[3]
      if (v === 6 || v === high - 8) return tones[5]
      // Its foot is one long moulding.
      if (v > high - 8) return tones[v === high - 7 ? 1 : v < high - 4 ? 2 : 3]
      const u = ((x % 8) + 8) % 8
      if (v < 9 || v > high - 11) return tones[u && u < 7 ? 3 : 4]
      // Many hands have been there.
      const worn = v < 12 + 30 * speck(Math.floor(x / 8), 3, 17) && u < 4 ? 1 : 0
      return tones[Math.max(1, flute[u] - worn)]
    },
  }
}
