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
  const old = echo(x, y)
  if (old) return old
  const [col, row] = [Math.floor(x / 26), Math.floor(y / 19)]
  if (gap < 7 || speck(col, row, 6) > 0.3) return null
  const [u, v] = [mod(x, 26) - 6 - 8 * speck(col, row, 7), mod(y, 19) - 4]
  return v >= 0 && v < 8 && Math.round(u + v * 0.7) === 0 ? '#332d5a' : null
}

// The walls keep old sounds as well, much wider than the stone does: a few long arcs to a room, broken off.
function echo(x, y) {
  const [col, row] = [Math.floor(x / 420), Math.floor(y / 300)]
  const [u, v] = [
    x - (col + 0.25 + 0.5 * speck(col, row, 61)) * 420,
    y - (row + 0.3 + 0.4 * speck(col, row, 62)) * 300,
  ]
  const far = Math.hypot(u, v * 1.15) + 7 * drift(x * 0.02, y * 0.02, 12)
  const n = Math.floor(far / 24)
  if (far > 190 || far < 30 || far % 24 > 1.7) return null
  if (drift(Math.atan2(v, u) * (n + 2) * 1.3 + 40, n * 5, 63) < 0.46) return null
  return n > 5 ? '#2e2954' : '#3d3368'
}

/** `inner` where `place` says so, and rock around it. */
const only = (place, inner) => ({
  tone: (x, y, gap) => (place(x, y) ? inner : rock).tone(x, y, gap),
})

const rock = wall(['#161632', '#1d1c3d', '#25214a', '#2f2957'], picked)

// Ribs of a vault, cut out of the rock by those who sang here: a pillar every eight squares, and between two
// of them an arch with a point.
const [first, bay, spring] = [5160, 128, 2084]
function vault(x, y) {
  if (x < first - 6 || x > first + 4 * bay + 6) return null
  const u = Math.abs(mod(x - first + bay / 2, bay) - bay / 2)
  if (u < 5)
    return u < 1 || u >= 4
      ? '#191733'
      : x < first + Math.round((x - first) / bay) * bay
        ? '#5d5288'
        : '#40386c'
  if (y > spring + 3 && y < spring + 9 && u < 9) return y < spring + 5 ? '#7a6ea6' : '#40386c'
  if (y > spring) return null
  // Two circles that meet over the middle.
  const far = Math.hypot(bay - 14 - u, (spring - y) * 0.92) - (bay - 20)
  if (far > 0 && far < 6) return far < 1 || far > 5 ? '#191733' : far > 3 ? '#5d5288' : '#40386c'
  return null
}

// Four knocks, again and again, cut by somebody who had time: long, short, long.
const knocks = [0, 7, 11, 18]
const counted = (x, y, gap) => {
  if (gap < 9) return null
  const [col, row] = [Math.floor(x / 92), Math.floor(y / 30)]
  if (speck(col, row, 31) < 0.42) return echo(x, y)
  const [u, v] = [mod(x, 92) - 14 - 30 * speck(col, row, 32), mod(y, 30) - 8 - 4 * speck(col, row, 33)]
  const here = knocks.some((one) => Math.round(u - one + v * 0.15) === 0)
  return here && v >= 0 && v < 9 ? (v < 2 ? '#5a4d86' : '#40386c') : echo(x, y)
}

// Rock that has cooled into columns, side by side like the pipes of an organ. The wind plays on them.
const pipes = (x, y, gap) => {
  const n = Math.floor(x / 19)
  const u = mod(x, 19)
  if (gap < 3) return '#14132c'
  const end = mod(y + 190 * speck(n, 1, 34), 190)
  if (end < 2 && u > 0) return '#51478a'
  if (end < 9 && u > 0) return u < 9 ? '#352f63' : '#231f45'
  if (u === 0) return '#100f25'
  if (u < 3) return speck(n, y >> 4, 35) < 0.8 ? '#3f3872' : null
  if (u > 13) return '#191735'
  return null
}

// How high the water has stood, one line under the other, each with its crust.
const [surface, shore] = [1284 + 46 * 16, 5040 + 151 * 16]
const tides = (x, y, gap) => {
  const line = y + 5 * drift(x * 0.013, 3, 36) + 2 * drift(x * 0.09, 5, 37)
  const n = Math.floor(line / 17)
  const v = line - n * 17
  const long = drift(x * 0.02, n * 9, 38)
  if (gap < 4 || v > 3 || long < 0.34) return null
  // Over the water its marks have dried.
  const dry = y < surface || x > shore
  if (v < 1) return dry ? '#4a3d4e' : long > 0.6 ? '#4d8f96' : '#2f5f73'
  return speck(x, n, 39) < 0.35 ? (dry ? '#372f45' : '#27465f') : null
}

// Stone that has run down in curtains, fold behind fold.
const folds = (x, y, gap) => {
  const u = x + 7 * Math.sin(y * 0.021) + 3 * Math.sin(y * 0.063 + x * 0.004)
  const n = Math.floor(u / 23)
  const v = u - n * 23
  const hem = drift(n * 3.1, 2, 40) * 180
  if (gap < 4 || mod(y, 320) < hem) return null
  if (v < 1) return '#12112a'
  if (v < 4) return '#4a3a72'
  if (v < 9) return '#33295a'
  return v > 18 ? '#19173a' : null
}

// The bottom of the wall was painted once, so that nobody ran into it, with an arrow every few steps. They
// all point the same way: to where dinner was.
const painted = (x, y, gap) => {
  const v = y - 1764
  if (v < 0 || v > 82 || gap < 2) return picked(x, y, gap)
  if (drift(x * 0.07, y * 0.09, 42) > 0.66) return picked(x, y, gap)
  if (v < 4) return '#8a5a5c'
  const u = mod(x, 176) - 88
  const arrow = Math.abs(v - 26) < 3 ? u > -22 && u < 12 : u > 4 && u < 20 && Math.abs(v - 26) < 20 - u
  if (arrow) return '#8a5a5c'
  return v % 21 === 0 || mod(x + (Math.floor(v / 21) % 2) * 17, 34) === 0 ? '#231d3f' : '#3a2f52'
}

// The gallery is cut along the beds of the rock, which hang through like cloths. The road under it has been
// polished by one long flank, at the height of its shoulder, in strokes that never end.
const worn = (x, y, gap) => {
  if (gap < 4) return null
  if (y > 2396) {
    const v = y - 2428 - 3 * drift(x * 0.006, 4, 51)
    if (v < 0 || v > 44) return speck(x >> 2, y >> 1, 52) > 0.985 ? '#3d3368' : null
    const long = drift(x * 0.013, Math.floor(v / 3) * 5, 53)
    if (Math.floor(v) % 3) return v > 8 && v < 30 ? '#2c2852' : null
    return long > 0.62 ? '#6a5da0' : long > 0.42 ? '#40386c' : null
  }
  const u = Math.abs(mod(x, 208) - 104)
  const line = y + (u * u) / 190 + 5 * drift(x * 0.02, 3, 54)
  const n = Math.floor(line / 21)
  if (line - n * 21 > 1.5 || drift(x * 0.02, n * 9, 55) < 0.4) return null
  return n % 3 ? '#2b3560' : '#3d4a7a'
}

export const walls = {
  rock,
  worn: wall(['#141a34', '#1a213f', '#222849', '#2b2f55'], worn),
  knocks: wall(['#161632', '#1d1c3d', '#25214a', '#2f2957'], counted),
  pipes: wall(['#1b1a3a', '#232048', '#2a2653', '#312c5e'], pipes),
  tides: wall(['#122138', '#162a43', '#1a3350', '#203c5b'], tides),
  folds: wall(['#1d1a3e', '#251f48', '#2e2653', '#382d60'], folds),
  painted: wall(['#1a1735', '#221d40', '#2b244b', '#352c57'], painted),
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
  choir: wall(['#1b1938', '#232045', '#2b2650', '#352d5c'], (x, y, gap) => {
    if (gap < 3) return null
    const rib = vault(x, y)
    if (rib) return rib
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
