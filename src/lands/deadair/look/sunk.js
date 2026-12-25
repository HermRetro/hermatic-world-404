import { drift, speck } from '../../kit/paint/raster.js'

// What lies in the ground of Dead Air: `(x, y) => 0 to 1`, how light it is there. In the snow that is
// how many of the grains are light, in colour it is a tone.
const S = Math.sin

/** Lines of equal pressure, winding through all of the hills. */
export function isobars(x, y) {
  const level = drift(x * 0.0085, y * 0.017, 41) * 9 + 0.35 * S(x * 0.05 + y * 0.03)
  const off = Math.abs(level - Math.round(level))
  return off < 0.13 ? 1 : 0.3 * (Math.floor(level) % 2)
}

/** Old test pictures, as large as a door, asleep in the rock, and the lines of a picture between them. */
export function cards(x, y) {
  const [wide, tall] = [230, 170]
  const j = Math.floor(y / tall)
  const i = Math.floor((x + (j % 2) * 110) / wide)
  const u = x + (j % 2) * 110 - i * wide - 60 - speck(i, j, 51) * 100
  const v = y - j * tall - 60 - speck(i, j, 52) * 50
  const lines = 0.22 + 0.16 * (((y >> 2) & 1) ^ 1) * (speck(i, y >> 5, 53) > 0.5 ? 1 : 0)
  if (speck(i, j, 54) < 0.35) return lines
  const r = Math.hypot(u, v)
  const [a, b] = [Math.abs(u), Math.abs(v)]
  if (a > 54 || b > 42) return lines
  if (a > 51 || b > 39) return 0.95
  if (Math.abs(r - 34) < 2) return 1
  if (r < 34) {
    if (a < 1.5 || b < 1.5) return 0.9
    if (v > 12) return (Math.floor((u + 40) / 9) % 4) / 4 + 0.15
    return v < -12 ? 0.6 : (x >> 2) & 1 ? 0.75 : 0.2
  }
  return ((u + 60) >> 3) & 1 ? 0.45 : 0.3
}

/** Layers of old moor, with ribs and shins of something very tall between them. */
export function layers(x, y) {
  const v = y + 9 * S(x * 0.013) + 5 * S(x * 0.041 + 1)
  const n = Math.floor(v / 13)
  const bone = Math.abs(((x + n * 71 + 6 * S(y * 0.08)) % 190) - 60)
  if (speck(n, Math.floor((x + n * 71) / 190), 57) < 0.3 && bone < (Math.abs((v % 13) - 6) > 4 ? 5 : 2))
    return 1
  return (v % 13) / 13 < 0.14 ? 0.9 : 0.25 + 0.4 * speck(n, 3, 58)
}

/** Rows of chairs, seen from behind, as far as the dark goes. */
export function seats(x, y) {
  const row = Math.floor(y / 14)
  const u = (((x + (row & 1) * 9) % 18) + 18) % 18
  const v = ((y % 14) + 14) % 14
  if (u < 2 || u > 15) return 0.15
  if (v < 2) return u < 4 || u > 13 ? 0.15 : 1
  return v < 9 ? 0.62 : 0.28
}
