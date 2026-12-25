import { backing } from '../../kit/paint/matter.js'
import { drift, speck, tint } from '../../kit/paint/raster.js'

// The walls behind the rooms. They are darker than any ground and lighter than the inside of the earth, and
// every room has its own, so nobody has to ask where they are.

/** A wall in soft shapes with something on top: `mark(x, y, level)` answers with one of the tones or -1. */
function wall(tones, mark, options = {}) {
  const soft = backing({ tones, ...options })
  const c = tones.map((one) => tint(one))
  return {
    tone(x, y, gap) {
      const n = mark(x, y, gap)
      return n < 0 ? soft.tone(x, y, gap) : c[n]
    },
  }
}
const mod = (a, n) => ((a % n) + n) % n

// Thin roots run through the earth, all of them roughly down.
const veins = (x, y) => {
  const u = x + 14 * Math.sin(y * 0.023) + 5 * Math.sin(y * 0.071)
  const n = Math.floor(u / 67)
  return speck(n, Math.floor(y / 190), 5) < 0.45 && mod(u, 67) < 2 ? 3 : -1
}

const earthy = ['#2f1b38', '#3b2241', '#47294a', '#533052']

export const walls = {
  earth: wall(earthy, veins),
  // Behind the beams, only near the edges: smoke has darkened it.
  rafters: wall(['#291a36', '#33203f', '#3d2847', '#49304f'], veins),
  // Patted flat by many paws, in short strokes.
  row: wall(['#3a2136', '#4a2b3d', '#583445', '#6a3f49'], (x, y) => {
    const row = Math.floor(y / 11)
    const u = mod(x + row * 23, 38)
    return mod(y, 11) === 4 && u < 7 && speck(Math.floor((x + row * 23) / 38), row, 9) < 0.4 ? 0 : -1
  }),
  // The only cold one: daylight comes down here.
  hare: wall(['#1f2f4a', '#28435d', '#32586f', '#3f7083'], veins, { reach: 60 }),
  // Boards laid upright, tar in the joints.
  store: wall(['#2b1a30', '#3d2438', '#4a2c3f', '#583545'], (x, y, gap) => {
    const n = Math.floor(x / 14)
    if (mod(x, 14) === 0) return 0
    return gap > 5 && mod(x, 14) === 1 && speck(n, Math.floor(y / 40), 3) < 0.6 ? 3 : -1
  }),
  // Inside the great root.
  bark: wall(['#2b1a33', '#35203a', '#432941', '#54303f'], (x, y) => {
    const u = x + 6 * Math.sin(y * 0.04) + 3 * Math.sin(y * 0.11 + 2)
    return mod(u, 13) < 1.5 ? 0 : mod(u, 13) < 3 && speck(Math.floor(u / 13), y >> 5, 2) < 0.4 ? 3 : -1
  }),
  // Plum paper with a small pattern. They are proud of it.
  museum: wall(['#3a1f3f', '#46264a', '#512c51', '#6d3f5c'], (x, y, gap) => {
    if (gap < 4) return 0
    const row = Math.floor(y / 16)
    const u = Math.abs(mod(x + (row % 2) * 12, 24) - 12)
    const v = Math.abs(mod(y, 16) - 7)
    return u + v === 5 || (u === 0 && v < 2) ? 3 : u + v < 5 ? 0 : -1
  }),
  // Clay that has been dug, filled in and dug again: the bites of shovels.
  works: wall(['#331c30', '#45263a', '#573142', '#6a3b48'], (x, y) => {
    const row = Math.floor(y / 22)
    const u = mod(x + (row % 2) * 17, 34) - 17
    const v = mod(y, 22)
    return Math.round(v - 15 + (u * u) / 26) === 0 &&
      speck(Math.floor((x + (row % 2) * 17) / 34), row, 6) < 0.6
      ? 0
      : -1
  }),
  // As dark as it gets.
  cellar: wall(['#1f1530', '#291c3b', '#332447', '#3f2d52'], veins),
  // Stones that are always wet.
  drip: wall(['#2a1f38', '#362842', '#42334c', '#51405a'], (x, y) => {
    const row = Math.floor((y + 4 * Math.sin(x * 0.02)) / 17)
    const u = mod(x + speck(row, 0, 8) * 60 + 3 * Math.sin(y * 0.2), 41)
    const v = mod(y + 4 * Math.sin(x * 0.02), 17)
    return v < 1.4 || u < 1.4 ? 0 : v < 3 && u > 4 && drift(x * 0.05, row, 3) > 0.55 ? 3 : -1
  }),
  // Felt in patches, sewn on by somebody patient.
  blanket: wall(['#33233f', '#3e2b48', '#493351', '#5c4059'], (x, y) => {
    const c = Math.floor(x / 48)
    const r = Math.floor((y + 9) / 36)
    const u = mod(x, 48)
    const v = mod(y + 9, 36)
    const seam = Math.min(u, 47 - u, v, 35 - v)
    if (seam === 0) return 0
    if (seam === 3) return mod(u + v, 6) < 3 ? 3 : -1
    return (c + r) % 2 && seam > 3 ? Math.min(2, 1 + Math.round(speck(c, r, 2))) : -1
  }),
  // The brick of the house that stood here, bare where the plaster has come off.
  boots: wall(['#2b1a33', '#41283f', '#523246', '#64404e'], (x, y) => {
    if (drift(x * 0.011, y * 0.013, 14) < 0.5) return -1
    const row = Math.floor(y / 8)
    return mod(y, 8) === 7 || mod(x + (row % 2) * 7, 14) === 13
      ? 0
      : speck(Math.floor((x + (row % 2) * 7) / 14), row, 4) < 0.25
        ? 3
        : -1
  }),
  // Earth that has moss on it, down where he lies.
  sleeper: wall(['#231c33', '#2e263d', '#3a3545', '#48464c'], veins, { reach: 46 }),
}
