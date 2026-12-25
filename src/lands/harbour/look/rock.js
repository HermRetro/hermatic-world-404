import { drift, speck, tint } from '../../kit/paint/raster.js'

// The rocks of the harbour have cooled in columns: tall prisms side by side, each broken across at heights of
// its own. Light catches their left side. Deep inside only the joints are left to see.
const tones = ['#0e1429', '#151c39', '#1b2344', '#232d54', '#2a3562', '#3f4d7c', '#6b7ba6', '#a9b6cf']
const c = tones.map((one) => tint(one))
const grass = ['#a5cf9b', '#63a68e', '#3f8a80', '#2f6f73', '#24505f'].map((one) => tint(one))

const cream = tint('#dfe3da')

const wide = 15
const edgeOf = (n) => n * wide + Math.round(speck(n, 0, 71) * 7)
const mod = (a, b) => ((a % b) + b) % b

/** What a prism looks like at a spot, `level` being how much light there is at all. */
export function prism(x, y, level) {
  // The columns lean a little, all the same way.
  const u = x + Math.round(4 * Math.sin(y * 0.011) + 1.5 * Math.sin(y * 0.047))
  let n = Math.floor(u / wide)
  if (u < edgeOf(n)) n--
  const from = u - edgeOf(n)
  const across = edgeOf(n + 1) - edgeOf(n)
  const long = 34 + Math.floor(speck(n, 1, 72) * 46)
  const v = mod(y + Math.floor(speck(n, 2, 73) * 90) + (from >> 2), long)
  if (from === 0 || v === 0) return Math.max(0, level - 2)
  const own = speck(n, Math.floor((y + speck(n, 2, 73) * 90) / long), 74)
  let tone = level + (own > 0.72 ? 1 : own < 0.24 ? -1 : 0)
  if (from < 3 || v === 1) tone++
  else if (from > across - 4) tone--
  return Math.max(0, Math.min(5, tone))
}

// The sea stood here once, up to row 62 of the land. It has left its salt on everything it touched, and below that
// line nothing has been quite dry since.
export const sea = -921
const salt = ['#8d93ab', '#b9c0d0', '#dfe3da'].map((one) => tint(one))
const [slime, mud] = ['#24505f', '#1c3a4e'].map((one) => tint(one))

/** What the sea has left at a spot `far` pixels inside the rock, or 0. It never came as far as the dock. */
export function tide(x, y, far, deep = 11) {
  if (y < sea - 9 || x > 4640) return 0
  const line = sea + 2.5 * Math.sin(x * 0.05) + 1.5 * Math.sin(x * 0.17)
  const worn = far + 5 * drift(x * 0.09, y * 0.3, 92)
  if (worn > deep) return 0
  const off = y - line
  if (Math.abs(off) < 2) return salt[Math.floor(speck(x, y, 93) * 3)]
  if (off < 0) return speck(x, y, 94) < 0.35 + off * 0.03 ? salt[0] : 0
  if (off < 12 && speck(x >> 1, y >> 1, 95) < 0.25) return salt[0]
  return worn < deep * 0.6 ? (speck(x >> 1, y, 96) < 0.4 ? slime : mud) : 0
}

/** Bare rock; with `green` something short grows on every upper side. */
export function basalt({ green = false } = {}) {
  return {
    soft: true,
    deep: tones[1],
    stones: null,
    tone(x, y, up, down, across) {
      const rough = speck(x, y, 75) * 1.4
      const left = up > 1 ? tide(x, y, Math.min(across, down)) : 0
      if (left) return left
      if (green) {
        const blades = 4 + 4 * drift(x * 0.13, 3, 76) + speck(x, 5, 77) * 3
        if (up < blades) {
          const n =
            up < 1 ? 0 : up < 2.4 + rough ? 1 : up < blades * 0.62 ? 2 : up < blades - 1.5 ? 3 : 4
          return grass[n]
        }
      } else if (up < 1) return cream
      else if (up < 2 + rough) return c[6]
      if (across < 1) return c[6]
      if (down < 1) return c[4]
      const near = Math.min(up * 0.9, across, down * 1.5) + 9 * (drift(x * 0.05, y * 0.05, 78) - 0.5)
      return c[prism(x, y, near < 7 ? 4 : near < 19 ? 3 : near < 40 ? 2 : 1)]
    },
  }
}

/** The same rock seen in the back of a cave, a good deal darker. */
export function cave({ from = 0, to = 3 } = {}) {
  return {
    tone(x, y, far) {
      const light = Math.min(1, far / 46) * 0.7 + 0.5 * drift(x * 0.012, y * 0.017, 79)
      const level = prism(x >> 1, y >> 1, from + Math.round(light * (to - from)))
      return c[Math.min(to + 1, level)]
    },
  }
}
