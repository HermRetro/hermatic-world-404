import { backing } from '../../kit/paint/matter.js'
import { drift, tint } from '../../kit/paint/raster.js'
import { calmAt, inMast, xOf, yOf } from '../places.js'

// What lies behind the calm rooms: quilted felt, so that no sound comes through, and the dark inside of the mast.
const felt = ['#211a36', '#2c1d40', '#382148', '#472a50'].map((one) => tint(one))
const [stitch, button] = [tint('#1c1730'), tint('#694459')]

// Folds of the felt, one value for a small square. The felt fills half of the land, and the desktop player is slow
// at sums, so a square is asked once and not sixteen times.
const [few, many] = [1024, 512]
const folds = new Float32Array(few * many).fill(-1)
function foldAt(x, y) {
  const [i, j] = [x >> 2, y >> 2]
  const at = (j & (many - 1)) * few + (i & (few - 1))
  if (folds[at] < 0) folds[at] = drift(i * 0.064, j * 0.084, 23) * 0.8
  return folds[at]
}

function quilted(x, y, gap) {
  const u = (((x + y) % 24) + 24) % 24
  const v = (((x - y) % 24) + 24) % 24
  if (u + v < 2) return button
  if (u === 0 || v === 0) return stitch
  const n = foldAt(x, y) + Math.min(1, gap / 40) * 0.45
  const puff = (u + v) / 48 - 0.5
  const i = Math.floor((n + puff * 0.22) * felt.length)
  return felt[Math.max(0, Math.min(felt.length - 1, i))]
}

// The mast from within: posts where its walls stand, and struts crossed between two floors of eight squares.
const [dark, strut, rim, rung] = ['#13122a', '#2a2540', '#4a3b52', '#1d1b34'].map((one) => tint(one))
function inside(x, y) {
  const u = x - xOf(138)
  const v = (((y - yOf(0)) % 64) + 64) % 64
  if (v < 3) return v ? strut : rim
  if (u < 0 || u >= 64) return u % 16 === 0 ? rim : (u & 15) < 4 ? strut : dark
  for (const at of [v, 63 - v]) {
    const off = Math.abs(u - at)
    if (off < 1) return rim
    if (off < 3) return strut
  }
  return u % 32 === 0 ? rung : dark
}

const ink = backing({ tones: ['#090b19', '#0c0e20', '#101228', '#15162f'], reach: 70 })

export const wall = {
  tone(x, y, gap) {
    if (inMast(x, y)) return inside(x, y)
    return calmAt(x, y)?.name === 'spot' ? ink.tone(x, y, gap) : quilted(x, y, gap)
  },
}

// Inside the house of the Serial: striped paper with a small flower, and panelling below on every floor.
const [paper, stripe, flower, panel, groove] = [
  '#1d101d',
  '#553a52',
  '#6f4a58',
  '#4a2d3e',
  '#120b16',
].map((one) => tint(one))
// The rows where its floors begin.
const floors = [60, 68, 76].map(yOf)
const [first, last] = [xOf(60), xOf(97)]
export const papered = {
  tone(x, y, gap) {
    if (x < first || x > last || calmAt(x, y)) return wall.tone(x, y, gap)
    const up = (y < floors[0] ? floors[0] : y < floors[1] ? floors[1] : floors[2]) - y
    if (up < 30) return up === 29 || x % 16 === 0 ? groove : up === 28 ? flower : panel
    const [u, v] = [((x % 16) + 16) % 16, (((y + (x & 16 ? 11 : 0)) % 22) + 22) % 22]
    if (Math.abs(u - 8) + Math.abs(v - 11) < 3) return flower
    return u < 2 || u > 13 ? stripe : paper
  },
}
