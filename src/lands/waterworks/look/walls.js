import { backing } from '../../kit/paint/matter.js'
import { drift, speck, tint } from '../../kit/paint/raster.js'
import { colAt, lime, px, py, rowAt } from './places.js'
import { windowAt } from './window.js'

// The walls behind the rooms. Where one ends and the next begins there is always a doorway or rock.
const mod = (a, n) => ((a % n) + n) % n

/** Soft shapes with a pattern on top: `mark(x, y, gap)` answers a tone, a colour of `more`, or -1. */
function wall(tones, mark, options, more = []) {
  const soft = backing({ tones, ...options })
  const c = [...tones, ...more].map((one) => tint(one))
  return (x, y, gap) => {
    const n = mark(x, y, gap)
    return n < 0 ? soft.tone(x, y, gap) : c[n]
  }
}

// Wet rock: here and there a thread of water has left a paler track.
const wet = wall(
  ['#101c33', '#152740', '#1a334b', '#204056'],
  (x, y) => {
    const u = x + 5 * Math.sin(y * 0.03) + 2 * Math.sin(y * 0.09)
    return mod(u, 53) < 1 && speck(Math.floor(u / 53), y >> 6, 5) < 0.4 ? 3 : -1
  },
  { reach: 40 },
)

// The last of the burrows: three squares of brown earth, and then somebody has laid tiles.
const earthen = wall(['#1c1730', '#271d38', '#35253f', '#472f45'], () => -1, { reach: 40 })

// The Well is round. Its rings of stone bend away from the eye, and its stones are narrower at the sides.
const [middle, half] = [px(178), 19 * 16]
const ringed = wall(
  ['#0f1f33', '#142a40', '#1a364b', '#234657'],
  (x, y, gap) => {
    const u = Math.max(-0.98, Math.min(0.98, (x - middle) / half))
    const v = y - py(64) + (y - py(64)) * u * u * 0.35
    const row = Math.floor(v / 24)
    const turn = Math.asin(u) * 190 + mod(row, 2) * 28
    if (mod(v, 24) < 1 || mod(turn, 56) < 1.2) return 4
    return gap > 5 && mod(v, 24) < 2 && speck(Math.floor(turn / 56), row, 4) < 0.5 ? 3 : -1
  },
  { grain: 0.8, reach: 44 },
  ['#0b1728'],
)

const foam = ['#cfeadb', '#5fb7a2', '#2f7f7a']
// A tiled wall with one line of white waves in it, at the height `line`.
const tiled = (tones, line, seam) =>
  wall(
    tones,
    (x, y) => {
      const v = mod(y - 4, 16)
      if (line) {
        const u = mod(x, 32) - 16
        const crest = line + 5 - Math.abs(u) * 0.42 + (u > 6 ? (u - 6) * 0.5 : 0)
        const below = y - crest
        if (below >= 0 && below < 3) return 5
        if (below >= 3 && below < 5) return 6
        if (below >= 7 && below < 8) return 7
      }
      if (v === 15 || mod(x, 16) === 15) return 4
      const which = speck(Math.floor(x / 16), Math.floor((y - 4) / 16), 17)
      if (which < 0.025) return 0
      return v === 0 && which > 0.55 ? 3 : -1
    },
    { grain: 0.55, reach: 46 },
    [seam, ...foam],
  )
const bottle = ['#10303a', '#143a44', '#19464f', '#1f535a']
/** Blind arches between flat pillars, on a wall that goes on behind them. */
function arcaded(wall, { from, bay, half, spring }, colours) {
  const [reveal, arch, shade] = colours.map((one) => tint(one))
  return (x, y, gap) => {
    const u = mod(x - px(from), bay) - bay / 2
    if (Math.abs(u) > half) return wall(x, y, gap)
    const top = py(spring) - 0.55 * Math.sqrt(half * half - u * u)
    if (y < top - 3) return wall(x, y, gap)
    if (y < top || Math.abs(u) > half - 3) return reveal
    if (y < top + 6 || u < 6 - half) return shade
    return mod(y - 4, 16) === 15 || mod(x, 16) === 15 ? shade : arch
  }
}
const waves = tiled(bottle, py(7) + 4, '#0b2430')
// In the cave behind the way in most of them have come off again, one by one.
const [bare, whole] = [px(12), px(39)]
function shed(x, y, gap) {
  const [u, v] = [Math.floor(x / 16), Math.floor((y - 4) / 16)]
  const kept = (16 * u - bare) / (whole - bare)
  const n = drift(u * 0.21, v * 0.27, 31) * 0.8 + speck(u, v, 32) * 0.2
  if (n > kept * 0.95 || y > py(16)) return wet(x, y, gap)
  return waves(x, y, gap)
}
const baths = arcaded(waves, { from: 47, bay: 144, half: 52, spring: 12 }, [
  '#2f7f7a',
  '#0d2833',
  '#0a1f2a',
])
const changing = tiled(bottle, py(31) + 4, '#0b2430')
const plain = tiled(['#0f2734', '#13303e', '#183b49', '#1e4754'], 0, '#0b1f2c')
// Before the way out stands dusty lilac light.
const lilac = tiled(['#231f3c', '#2c2748', '#38315a', '#463e6a'], 0, '#191631')
// The Tank: the same tiles after years under water.
// What light there is comes down in slanting bands through the floor of glass.
const under = tiled(['#0b1f2c', '#0e2934', '#12343c', '#173f45'], lime.tank + 40, '#091824')
const beam = ['#1a4c52', '#246067', '#33777c'].map((one) => tint(one))
const arches = arcaded(under, { from: 9, bay: 176, half: 60, spring: 47 }, [
  '#1d4f52',
  '#081724',
  '#06131f',
])
// Something has gone round in here for so long that its side has polished a path into the green, and it has
// leaned on the wall now and then, with four fingers.
const polished = ['#30766f', '#479488', '#225c5c'].map((one) => tint(one))
const path = (x) => py(49.5) + 44 * Math.sin((x - px(9)) * 0.0135) + 9 * Math.sin(x * 0.041)
const hands = [
  [px(16.5), py(45.5), -1],
  [px(28), py(53.5), 1],
  [px(31), py(42), 1],
  [px(43.5), py(43.5), -1],
  [px(48.5), py(54), 1],
]
/** What her great neighbour has left on the tiles: 1 polished, 2 the rim of it, 0 nothing. */
function rubbed(x, y) {
  for (const [hx, hy, way] of hands) {
    const [u, v] = [(x - hx) * way, y - hy]
    if (Math.abs(u) > 26 || Math.abs(v) > 26) continue
    if (u * u + v * v * 1.3 < 90) return 1
    for (let n = 0; n < 4; n++) {
      const a = -2.5 + n * 0.62
      const along = u * Math.cos(a) + v * Math.sin(a)
      const off = Math.abs(u * Math.sin(a) - v * Math.cos(a))
      if (along > 6 && along < 19 && off < 2.2) return 1
      if (Math.hypot(u - 20 * Math.cos(a), v - 20 * Math.sin(a)) < 3.6) return 1
    }
  }
  const v = Math.abs(y - path(x))
  const wide = 15 + 4 * drift(x * 0.05, 3, 8)
  if (v > wide) return 0
  return v > wide - 5 && speck(x >> 1, y >> 1, 6) < 0.5 ? 0 : v > wide - 7 ? 2 : 1
}
function drowned(x, y, gap) {
  const rub = y > py(40) ? rubbed(x, y) : 0
  if (rub && mod(y - 4, 16) !== 15 && mod(x, 16) !== 15)
    return polished[rub === 2 ? 2 : mod(y - 4, 16) < 2 ? 1 : 0]
  const v = y - py(37)
  const u = mod(x - v * 0.55, 176)
  const reach = 230 + 60 * Math.sin(Math.floor((x - v * 0.55) / 176) * 2.3)
  const wide = u < 46 || (u > 60 && u < 72)
  if (v < 0 || v > reach || !wide || mod(y - 4, 16) === 15 || mod(x, 16) === 15) return arches(x, y, gap)
  // They fade by losing one dot after the other.
  const thin = (v / reach) * 4
  const dot = [0, 2, 3, 1][(x & 1) + 2 * (y & 1)]
  return dot + 0.5 < thin ? arches(x, y, gap) : beam[v < reach * 0.25 ? 2 : v < reach * 0.55 ? 1 : 0]
}

// Blue paper with a small falling drop on it, and a rail of brass at the height of a chair.
const quiet = wall(
  ['#171a38', '#1c2042', '#22274d', '#292f59'],
  (x, y) => {
    const rail = y - py(12)
    if (rail > 0) return rail < 2 ? 5 : rail < 4 ? 4 : mod(x, 48) < 2 ? 0 : -1
    const row = Math.floor(y / 24)
    const u = Math.abs(mod(x + (row % 2) * 16, 32) - 16)
    const v = mod(y, 24) - 8
    return v >= 0 && v < 8 && u <= Math.min(v * 0.5, 2) ? 3 : v === 10 && u < 3 ? 3 : -1
  },
  { grain: 0.7, reach: 50 },
  ['#6d3945', '#c98446'],
)

// Blocks as large as wardrobes. Below the line of lime they are green.
const blocks = (tones, seam) =>
  wall(
    tones,
    (x, y, gap) => {
      const row = Math.floor((y - 4) / 32)
      const u = mod(x + (row % 2) * 32, 64)
      const v = mod(y - 4, 32)
      if (v === 31 || u === 63) return 4
      return gap > 4 && v === 0 && speck(Math.floor((x + (row % 2) * 32) / 64), row, 3) < 0.5 ? 3 : -1
    },
    { grain: 0.8, reach: 50 },
    [seam],
  )
const dry = blocks(['#1b2a40', '#22344b', '#2a3f57', '#334b63'], '#131f33')
const mossy = blocks(['#10273a', '#153344', '#1a404e', '#224f5a'], '#0c1c2c')
// Low vaults from pillar to pillar.
const vaulted = arcaded(mossy, { from: 95.5, bay: 176, half: 66, spring: 68 }, [
  '#2f6167',
  '#0d1f30',
  '#0a1828',
])
const lined = wall(['#f3f7e2', '#c9d9cc', '#93b3ab', '#93b3ab'], () => -1, { grain: 1 })

// Plates riveted to one another, brown as an old kettle.
const plates = wall(
  ['#221c33', '#2d233b', '#392a42', '#463348'],
  (x, y, gap) => {
    const [u, v] = [mod(x, 48), mod(y - 4, 48)]
    if (u === 0 || v === 0) return 4
    if (u === 1 || v === 1) return gap > 6 ? 3 : -1
    return (u === 5 || u === 44) && v % 11 === 5 ? 5 : -1
  },
  { grain: 0.7, reach: 44 },
  ['#171329', '#7a5358'],
)

// The bottom of a sea: nothing but blue.
const seabed = wall(['#0d1f38', '#112a45', '#163752', '#1c4660'], () => -1, { grain: 1.2, reach: 70 })

// Which wall is where: first column and row, last column and row. The first that holds a square wins.
const places = [
  [0, 0, 2, 19, earthen],
  [3, 0, 37, 15, shed],
  [3, 0, 37, 19, wet],
  [38, 0, 81, 20, baths],
  [82, 0, 121, 20, dry],
  [82, 18, 91, 25, dry],
  [122, 0, 161, 16, quiet],
  [122, 17, 137, 22, dry],
  [162, 0, 199, 23, wet],
  [184, 36, 191, 44, wet],
  [0, 20, 40, 36, plates],
  [41, 20, 87, 36, changing],
  [158, 24, 199, 36, lilac],
  [158, 38, 166, 45, dry],
  [158, 45, 199, 57, plates],
  [60, 53, 82, 60, mossy],
  [8, 37, 59, 60, drowned],
  [60, 37, 91, 53, mossy],
  [0, 61, 41, 73, plain],
  [42, 60, 81, 75, mossy],
  [82, 60, 121, 78, vaulted],
  [122, 60, 160, 79, seabed],
  [160, 57, 199, 75, ringed],
]
const kinds = new Map()
function wallAt(col, row) {
  const key = row * 256 + col
  let one = kinds.get(key)
  if (!one) {
    one = places.find(([c0, r0, c1, r1]) => col >= c0 && col <= c1 && row >= r0 && row <= r1)?.[4] ?? wet
    kinds.set(key, one)
  }
  return one
}

const post = ['#0a1a26', '#16414a', '#1f5c5f', '#5fb7a2'].map((one) => tint(one))

export const back = {
  tone(x, y, gap) {
    const seen = windowAt(x, y)
    if (seen) return seen
    const [col, row] = [colAt(x), rowAt(y)]
    // The white line all round the Well and the room beside it.
    if (row === 67 && col > 122 && Math.abs(y - lime.well - 1.5 * Math.sin(x * 0.06)) < 2)
      return lined(x, y, gap)
    const own = wallAt(col, row)
    // Where one wall ends beside another there stands a flat pillar of tiles.
    const u = mod(x, 16)
    const beside = u < 6 ? wallAt(col - 1, row) : u > 9 ? wallAt(col + 1, row) : own
    if (beside === own) return own(x, y, gap)
    const v = u < 6 ? u + 6 : u - 10
    return mod(y - 4, 16) === 15 ? post[0] : post[v === 0 || v === 11 ? 0 : v === 1 ? 3 : v < 8 ? 2 : 1]
  },
}
