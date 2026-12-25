import { drift, speck, tint } from '../../kit/paint/raster.js'
import { left, top } from '../place.js'
import { mix, paper } from './tones.js'

// What stands behind her in every room. All of it is kept close and dark, so that nothing on it looks like
// something to stand on; near the rock it sinks into shadow.
const flat = (list) => Uint32Array.from(list, (one) => tint(one))

// Each drawing knows four tones by number and gets darker towards the rock in three loose steps.
function shaded(tones, reach, paint) {
  const steps = [0.62, 0.36, 0.14, 0].map((part) => flat(tones.map((one) => mix(one, '#0f1026', part))))
  return {
    tone(x, y, gap) {
      const far = gap + 10 * drift(x * 0.06, y * 0.06, 71)
      const n = far < reach * 0.25 ? 0 : far < reach * 0.6 ? 1 : far < reach ? 2 : 3
      return steps[n][paint(x, y, gap)]
    },
  }
}

/** Books up to the vault, with a pillar every ten squares: the Reading Room. */
const books = ['#241a33', '#33243c', '#463043', '#5a3d4a', '#3d2c49', '#3a3448', '#4a3440']
export const stacked = () =>
  shaded(books, 60, (x, y) => {
    const u = (((x + 24) % 160) + 160) % 160
    if (u < 26) {
      if (u === 0 || u === 25) return 0
      if (u < 4) return 3
      // Its flutes.
      return u % 6 === 5 ? 0 : u % 6 === 0 ? 2 : 1
    }
    const v = ((y % 28) + 28) % 28
    const shelf = Math.floor(y / 28)
    if (v > 23) return v === 24 ? 3 : v === 27 ? 0 : 2
    const cell = Math.floor(x / 13)
    const w = x - cell * 13
    const cut = 4 + Math.floor(speck(cell, shelf, 81) * 5)
    const second = w >= cut
    const n = speck(cell * 2 + (second ? 1 : 0), shelf, 82)
    const tall = 12 + Math.floor(n * 9)
    if (v < 24 - tall || w === cut || w === 0 || n < 0.1) return 0
    return n > 0.86 ? 4 : n > 0.62 ? 5 : n > 0.4 ? 1 : n > 0.24 ? 2 : 6
  })

/** Pigeonholes with rolls and slips in some of them. */
export const holes = () =>
  shaded(['#221830', '#3b2739', '#553747', '#6b4650', '#8a6a5c'], 56, (x, y) => {
    const u = ((x % 24) + 24) % 24
    const v = (((y + 6) % 20) + 20) % 20
    const [c, r] = [Math.floor(x / 24), Math.floor((y + 6) / 20)]
    if (u < 3 || v < 3) return u === 0 || v === 0 ? 3 : 2
    const n = speck(c, r, 83)
    if (n > 0.8 && v > 11 && u > 6) return v === 12 ? 4 : u % 5 === 0 ? 0 : 2
    if (n > 0.66 && n < 0.8 && (u - 13) * (u - 13) + (v - 14) * (v - 14) < 20)
      return (u - 13) * (u - 13) + (v - 14) * (v - 14) < 5 ? 0 : 3
    return v < 7 || u < 5 ? 0 : 1
  })

/** A quilt. The land is held together by thread, and here one sees the back of it. */
export const quilt = () =>
  shaded(['#1f1a38', '#2c2342', '#38294a', '#46314e', '#7d5a5c'], 70, (x, y) => {
    const [a, b] = [x + y * 1.5, x - y * 1.5]
    const [c, r] = [Math.floor(a / 64), Math.floor(b / 64)]
    const [u, v] = [a - c * 64, b - r * 64]
    if (u < 1.5 || v < 1.5) return 0
    // Stitches along the inner side of each patch.
    if ((u > 5 && u < 6.5 && v > 5 && y % 6 < 3) || (v > 5 && v < 6.5 && u > 5 && y % 6 < 3)) return 4
    const n = speck(c, r, 84)
    const print = n > 0.7 && (u | 0) % 16 < 3 && (v | 0) % 16 < 3
    return print ? 3 : n < 0.35 ? 1 : n < 0.7 ? 2 : 1
  })

/** Iron shelves, mostly empty, and pipes: under the floor. */
export const racks = () =>
  shaded(['#17142b', '#201a35', '#2c223e', '#3b2c46', '#4b3547'], 46, (x, y) => {
    const u = ((x % 96) + 96) % 96
    const v = (((y + 4) % 40) + 40) % 40
    if (u < 5) return u === 0 ? 3 : u === 4 ? 0 : 2
    if (v > 34) return v === 35 ? 3 : v === 39 ? 0 : 2
    const [c, r] = [Math.floor(x / 96), Math.floor((y + 4) / 40)]
    const n = speck(c, r, 85)
    const box = 14 + Math.floor(n * 40)
    // A crate here, a few books lying there.
    if (n > 0.55 && u > 12 && u < 12 + box && v > 14) return v === 15 ? 3 : (u - 12) % 14 === 0 ? 0 : 2
    if (n < 0.3 && u > 50 && u < 78 && v > 24) return v % 5 === 0 ? 0 : 3
    return drift(x * 0.05, y * 0.05, 86) > 0.62 ? 1 : 0
  })

/** Panels with sea charts in frames. */
export const charts = () =>
  shaded(['#201b36', '#2e2440', '#43304a', '#5f424f', '#6f5a58', '#54475a'], 52, (x, y) => {
    const u = ((x % 128) + 128) % 128
    const v = (((y - 8) % 104) + 104) % 104
    const [c, r] = [Math.floor(x / 128), Math.floor((y - 8) / 104)]
    if (u > 14 && u < 112 && v > 16 && v < 86) {
      if (u < 18 || u > 108 || v < 20 || v > 82) return u === 15 || v === 17 ? 4 : 3
      const land = drift(x * 0.035 + c * 9, y * 0.045 + r * 5, 87)
      if (land > 0.6) return land < 0.63 ? 4 : 2
      return v % 16 === 4 || u % 18 === 2 ? 2 : 5
    }
    return v % 104 < 3 || u % 32 === 0 ? 0 : u % 32 === 1 ? 2 : 1
  })

/** Slats under a roof, with the light of a dormer in them. */
export const slats = () =>
  shaded(['#251c36', '#392840', '#4c344a', '#6a4950'], 40, (x, y) => {
    const v = (((y + Math.floor(x / 57)) % 12) + 12) % 12
    if (v < 1) return 0
    if (v === 1) return 3
    return ((x % 114) + 114) % 114 < 2 ? 0 : drift(x * 0.03, y * 0.3, 88) > 0.58 ? 2 : 1
  })

/** Striped paper with a small shell on it: the room round the glass case. */
export const striped = () =>
  shaded(['#221d3c', '#2d2445', '#3a2a4a', '#5a3f55', '#7d5a5c'], 60, (x, y) => {
    const u = ((x % 32) + 32) % 32
    const v = (((y + (Math.floor(x / 32) % 2) * 20) % 40) + 40) % 40
    const [a, b] = [u - 24, v - 20]
    if (b <= 0 && b > -7 && Math.abs(a) <= 6 + b * 0.5) return a % 2 ? 3 : 4
    if (b > 0 && b < 3 && Math.abs(a) < 3) return 3
    return u < 16 ? 1 : u === 16 || u === 31 ? 0 : 2
  })

/** Brick by somebody in a hurry. */
export const bricks = ({ tones = ['#1a1530', '#2a1f38', '#352640', '#443048'], reach = 44 } = {}) =>
  shaded(tones, reach, (x, y) => {
    const row = Math.floor(y / 8)
    const u = (((x + (row % 2) * 9 + Math.floor(speck(row, 1, 89) * 5)) % 18) + 18) % 18
    if (((y % 8) + 8) % 8 === 0 || u === 0) return 0
    const n = speck(Math.floor((x + (row % 2) * 9) / 18), row, 90)
    return n > 0.8 ? 3 : n > 0.4 ? 2 : 1
  })

/** Paper with nothing on it, inside the line. */
export const blank = () => {
  const [edge, soft, face] = flat([paper.shade, '#dcc096', paper.light])
  return { tone: (x, y, gap) => (gap < 3 ? edge : gap < 7 ? soft : face) }
}

/** Rock at the back of the sea, with the net of light that hangs on everything under water. */
export const deepRock = ({
  tones = ['#13203f', '#17294b', '#1b3357', '#214263'],
  net = '#2c5a70',
} = {}) =>
  shaded([...tones, net], 60, (x, y) => {
    const a = drift(x * 0.02, y * 0.026, 91)
    const web = Math.abs(drift(x * 0.045 + a * 3, y * 0.06, 92) - 0.5)
    if (web < 0.012) return 4
    return a > 0.66 ? 3 : a > 0.5 ? 2 : a > 0.34 ? 1 : 0
  })

// The main of the filter, as thick as a tower: all the other pipes run into it. It has a dial that says how
// clean the water is, on a scale nobody has marked.
const riserAt = left + 66 * 16
const [half, dialAt] = [38, top + 49 * 16]
function riser(u, y) {
  const far = Math.abs(u)
  const v = (((y - top) % 72) + 72) % 72
  const collar = v < 12
  if (far > half + (collar ? 6 : 0)) return -1
  const [a, b] = [u - 2, y - dialAt]
  const ring = Math.hypot(a, b)
  if (ring < 23) {
    if (ring > 20) return 5
    if (ring > 18) return 0
    const hand = Math.abs(a * 0.8 + b * 0.6) < 1.1 && a * 0.6 - b * 0.8 > -4
    const mark = ring > 13 && Math.abs(Math.sin(Math.atan2(b, a) * 4)) < 0.16
    return hand ? 0 : mark && b < 6 ? 1 : 4
  }
  if (collar && (v === 0 || v === 11)) return 0
  if (collar && v > 4 && v < 8 && (((u + 40) % 13) + 13) % 13 < 3) return v === 5 ? 5 : 1
  if (far > half + (collar ? 4 : -2)) return 0
  // Round: the light comes from above on the left.
  return u < -30 ? 2 : u < -24 ? 4 : u < -10 ? 3 : u < 16 ? 2 : 1
}

/** Ribbed pipes of the filter, under the gravel. */
export const filter = () =>
  shaded(['#121a36', '#182646', '#1f3553', '#2b4a60', '#3d6470', '#5b8c90'], 46, (x, y) => {
    const main = riser(x - riserAt, y)
    if (main >= 0) return main
    const row = Math.floor((y + 2) / 46)
    const v = y + 2 - row * 46
    if (v < 22) {
      const rib = (((x + row * 5) % 12) + 12) % 12 < 2 ? 1 : 0
      const lit = v < 1 ? 0 : v < 4 ? 3 : v < 7 ? 4 : v < 14 ? 2 : v < 21 ? 1 : 0
      return Math.max(0, lit - rib)
    }
    // Slits between them, through which the mud is drawn.
    return drift(x * 0.05, y * 0.08, 93) > 0.55 ? 1 : 0
  })

/** The unpainted inside of the ornament. */
export const hollowCast = () =>
  shaded(['#28324f', '#36435f', '#46546c', '#5a6877'], 40, (x, y) => {
    const u = ((x % 64) + 64) % 64
    if (u === 9) return 3
    if (u === 10) return 0
    return drift(x * 0.05, y * 0.05, 94) > 0.55 ? 2 : 1
  })

/** One wall, and others in some places of the land. */
export function walls(usual, places) {
  const find = (x, y) =>
    places.find(([, a, b, c, e]) => x >= a * 16 && x < c * 16 + 16 && y >= b * 16 && y < e * 16 + 16)
  return (left, top) => ({
    tone: (x, y, gap) => (find(x - left, y - top)?.[0] ?? usual).tone(x, y, gap),
  })
}
