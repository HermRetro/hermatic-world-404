import { backing } from '../../kit/paint/matter.js'
import { drift, speck, tint } from '../../kit/paint/raster.js'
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

const mod = (v, n) => ((v % n) + n) % n

// Interval: the front curtain of a picture house, long folds down to a hem with a fringe.
const velvet = ['#1c1026', '#2a1530', '#3b1b3a', '#4c2440', '#5b2c46'].map((one) => tint(one))
const [hem, fringe] = [tint('#a86a4a'), tint('#6d3f45')]
const stageFloor = yOf(56)
function draped(x, y, gap) {
  const up = stageFloor - y
  if (y < yOf(48) || x > xOf(136)) return quilted(x, y, gap)
  // The rod it hangs from.
  if (y < yOf(48) + 4) return y === yOf(48) ? hem : y < yOf(48) + 3 ? fringe : velvet[0]
  if (up < 13) return up > 9 ? hem : up > 2 && mod(x, 3) ? fringe : velvet[0]
  const u = x + 3 * foldAt(x & ~15, y)
  const n = 0.5 + 0.5 * Math.sin(u * 0.36 + 1.4 * Math.sin(u * 0.05))
  return velvet[Math.min(4, Math.floor((n * 0.75 + Math.min(1, gap / 60) * 0.3) * 5))]
}

// Duct: the backs of televisions from the floor to the roof, each with its slots, its bulge and its number.
const shell = ['#1d1a2f', '#262138', '#322a42', '#40354c'].map((one) => tint(one))
const [slot, warm, chalk] = [tint('#0f0e1e'), tint('#8a4d4c'), tint('#63546c')]
const [setWide, setTall] = [38, 30]
function backs(x, y) {
  const v = mod(y - yOf(72), setTall)
  const j = Math.floor((y - yOf(72)) / setTall)
  const moved = x + (j & 1) * 13
  const [u, i] = [mod(moved, setWide), Math.floor(moved / setWide)]
  if (u < 2 || v < 2) return slot
  const kind = speck(i, j, 31)
  if (u === 2 || v === 2) return shell[3]
  const [a, b] = [Math.abs(u - 20), Math.abs(v - 14)]
  if (a < 10 && b < 8) {
    if (a === 9 || b === 7) return shell[3]
    return a < 2 && b < 2 ? (kind < 0.3 ? warm : slot) : shell[0]
  }
  // Slots for the heat. In some of them there is still a glow.
  if (v > 23 && v < 28 && u > 5 && u < 35) return u % 3 ? shell[1] : kind < 0.45 ? warm : slot
  if (kind > 0.75 && u > 29 && v > 4 && v < 9) return chalk
  return shell[kind < 0.5 ? 1 : 2]
}

// Stand By: boards with holes that swallow every sound, and slats along the floor.
const deaf = ['#1e1830', '#28203b', '#322743', '#3b2d4a'].map((one) => tint(one))
const [slat, ledge] = [tint('#573a52'), tint('#8b4c50')]
const ground = yOf(96)
function boarded(x, y, gap) {
  const up = ground - y
  if (up < 34) {
    if (up > 31) return up === 33 ? ledge : slot
    const u = mod(x, 9)
    return u < 2 ? slot : u === 2 ? slat : deaf[2]
  }
  if (mod(x, 64) === 0 || mod(up - 34, 48) === 0) return deaf[0]
  const [u, v] = [mod(x, 8), mod(up, 8)]
  const n = foldAt(x, y) + Math.min(1, gap / 50) * 0.5
  if (u > 2 && u < 5 && v > 2 && v < 5) return deaf[0]
  return deaf[1 + Math.min(2, Math.floor(n * 3))]
}

/** What hangs, stands or leans behind the calm rooms, from the top of the mast to its foot. */
/** @type {[number, (x: number, y: number, gap: any) => any][]} */
const linings = [
  [19, quilted],
  [57.6, draped],
  [79.4, backs],
  [120, boarded],
]
const rows = linings.map(([row]) => yOf(row))

export const wall = {
  tone(x, y, gap) {
    if (inMast(x, y)) return inside(x, y)
    if (calmAt(x, y)?.name === 'spot') return ink.tone(x, y, gap)
    return linings[
      Math.max(
        0,
        rows.findIndex((row) => y < row),
      )
    ][1](x, y, gap)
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
