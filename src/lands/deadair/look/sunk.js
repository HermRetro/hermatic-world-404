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

// Every pixel of a room asks once, and the desktop player is slow at sums. What is the same for a whole column of
// them, or for a whole television, is reckoned only once.
const long = 4096
/** Three middles and three widths for every column, in a ring as long as the land and more. */
const cables = new Float64Array(long * 6)
const asked = new Int32Array(long).fill(-1)
function cablesAt(x) {
  const at = ((x % long) + long) % long
  if (asked[at] === x) return at * 6
  asked[at] = x
  for (let n = 0; n < 3; n++) {
    cables[at * 6 + n] = n * 62 + 24 * S(x * 0.012 + n * 2) + 9 * S(x * 0.037 + n)
    cables[at * 6 + 3 + n] = 5 + 2 * S(x * 0.021 + n * 3)
  }
  return at * 6
}
const old = { i: null, j: null, u: 0, v: 0, w: 0, h: 0 }
function setAt(i, j) {
  if (old.i === i && old.j === j) return old
  const large = speck(i, j, 74) < 0.5 ? 0 : 7
  const there = speck(i, j, 73) < 0.6
  Object.assign(old, { i, j, u: 50 + speck(i, j, 71) * 50, v: 50 + speck(i, j, 72) * 20 })
  return Object.assign(old, { w: there ? 25 + large : 0, h: there ? 19 + large / 2 : 0 })
}

/** Under the calm rooms: televisions that have been forgotten in the wall, and the cables that still go to them. */
export function backs(x, y) {
  const [wide, tall] = [150, 104]
  const j = Math.floor(y / tall)
  const moved = x + (j & 1) * 70
  const i = Math.floor(moved / wide)
  const set = setAt(i, j)
  const u = moved - i * wide - set.u
  const v = y - j * tall - set.v
  const [a, b] = [Math.abs(u), Math.abs(v)]
  if (a < set.w && b < set.h) {
    if (a > set.w - 2 || b > set.h - 2) return 0.7
    // The bulge of the tube, with slots for the heat, and the hole where the cable goes in.
    if (a < 11 && b < 9) return a > 9 || b > 7 ? 0.7 : a < 2 && b < 2 ? 0.99 : 0.2
    return b > 5 && (v & 3) === 0 ? 0.2 : 0.45
  }
  // Three bundles of cables, one over the other, each of a few that never quite part.
  const first = cablesAt(x)
  for (let n = 0; n < 3; n++) {
    const middle = cables[first + n]
    const spread = cables[first + 3 + n]
    const off = ((((y - middle) % 186) + 186) % 186) - 20
    const k = Math.round(off / spread)
    if (k < 0 || k > 2 + n) continue
    const gap = Math.abs(off - k * spread)
    if (gap < 1) return k & 1 ? 0.6 : 0.8
    if (gap < 2) return 0.05
  }
  return 0.3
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
