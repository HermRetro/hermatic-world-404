import { backing } from '../../kit/paint/matter.js'
import { drift, speck, tint } from '../../kit/paint/raster.js'

// The walls behind the rooms: darker than the edge of any ground, lighter than the inside of the rock.
const mod = (a, n) => ((a % n) + n) % n

/** A wall in soft shapes with something on it: `mark(x, y, gap)` answers a colour or null. */
function wall(tones, mark, options = {}) {
  const soft = backing({ tones, ...options })
  const inks = new Map()
  const inkOf = (hex) => {
    if (!inks.has(hex)) inks.set(hex, tint(hex))
    return inks.get(hex)
  }
  return {
    tone(x, y, gap) {
      const hex = mark(x, y, gap)
      return hex ? inkOf(hex) : soft.tone(x, y, gap)
    },
  }
}

// Marks of picks, in short strokes that all fall the same way.
const picked = (x, y, gap) => {
  const [col, row] = [Math.floor(x / 26), Math.floor(y / 19)]
  if (gap < 7 || speck(col, row, 6) > 0.3) return null
  const [u, v] = [mod(x, 26) - 6 - 8 * speck(col, row, 7), mod(y, 19) - 4]
  return v >= 0 && v < 8 && Math.round(u + v * 0.7) === 0 ? '#332d5a' : null
}

/** `inner` where `place` says so, and rock around it. */
const only = (place, inner) => ({
  tone: (x, y, gap) => (place(x, y) ? inner : rock).tone(x, y, gap),
})

const rock = wall(['#13132b', '#191834', '#201d3e', '#282349'], picked)

export const walls = {
  rock,
  // Boards stood upright and tarred, in the one place where it is always warm.
  lamps: wall(['#261a30', '#2f2038', '#392740', '#442f47'], (x, y) => {
    const n = Math.floor(x / 17)
    const u = mod(x, 17)
    if (u === 0) return '#1c1429'
    if (u === 1 && speck(n, y >> 5, 3) < 0.55) return '#51394f'
    if (mod(y, 92) === 11 && u % 8 === 4) return '#694459'
    return null
  }),
  // Wallpaper out here, but only as far as the cabin goes: small lamps in rows, one like the other.
  paper: only(
    (x, y) => x > 7376 && y < 1540,
    wall(['#33253f', '#3d2c47', '#47334e', '#513b55'], (x, y, gap) => {
      if (gap < 3) return '#241a33'
      const row = Math.floor(y / 20)
      const u = Math.abs(mod(x + (row % 2) * 11, 22) - 11)
      const v = mod(y, 20)
      if (u === 0 && v < 4) return '#694459'
      if (u < 3 && v >= 4 && v < 9) return u === 0 ? '#c57351' : '#694459'
      return null
    }),
  ),
  // Smooth, in long arches one within the other, all of them around the mouth.
  choir: wall(['#181733', '#1f1c3d', '#262247', '#2f2951'], (x, y, gap) => {
    if (gap < 6) return null
    const far = Math.hypot(x - 5112, (y - 2150) * 1.5) + 6 * drift(x * 0.02, y * 0.02, 4)
    return mod(far, 62) < 2 && drift(x * 0.03, y * 0.03, 8) > 0.38 ? '#41306e' : null
  }),
  // The same felt again, sewn on in squares.
  felt: only(
    (x, y) => y < 2372,
    wall(['#172a33', '#1c343a', '#223f42', '#294a4a'], (x, y) => {
      const [u, v] = [mod(x + 3 * Math.sin(y * 0.05), 44), mod(y + 3 * Math.sin(x * 0.04), 37)]
      if (u < 1 || v < 1) return '#13222c'
      return (u < 2 && y % 5 < 2) || (v < 2 && x % 5 < 2) ? '#3f6a62' : null
    }),
  ),
}
