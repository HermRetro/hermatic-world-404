import { backing } from '../../kit/paint/matter.js'
import { drift, speck, tint } from '../../kit/paint/raster.js'
import { front, heap, parts } from './house.js'
import { printed, prints } from './prints.js'
import { xOf, yOf } from './where.js'
import { houses, sill, tall as glazed } from './windows.js'

// The walls behind the rooms. Whatever was fixed to a house has turned with it: panels lie along its old
// floor, stripes run from there to its old ceiling, and its windows look where they always looked.
const mod = (a, n) => ((a % n) + n) % n
const palette = (list) => list.map((one) => tint(one))
const channel = (hex, n) => parseInt(hex.slice(n, n + 2), 16)
const blend = (a, b) =>
  '#' +
  [1, 3, 5].map((n) => ((channel(a, n) + channel(b, n)) >> 1).toString(16).padStart(2, '0')).join('')

/** A wall in soft shapes with something on it: `mark(x, y, gap)` answers with one of the tones, `more` included, or -1. */
function wall(tones, mark = (_x, _y, _gap) => -1, more = []) {
  const soft = backing({ tones, grain: 0.6 })
  const c = palette([...tones, ...more])
  return (x, y, gap) => {
    const n = mark(x, y, gap)
    return n < 0 ? soft.tone(x, y, gap) : c[n]
  }
}

/**
 * The inside of a house. `floor` is the side its floor was on, `storeys` where floors were: columns or rows.
 * `tones` are the paper from dark to light, `wood` the panels below it.
 */
function papered({ floor, storeys, tones, wood, print = null, tall = 96, panel = 22, windows = null }) {
  const c = palette(tones)
  const faded = tint(blend(tones[0], tones[1]))
  const w = palette(wood)
  const glass = palette(['#1a1a38', '#2b2c52', '#0f0f24', '#8d82a6'])
  const lines = storeys.map((n) => (floor === 'left' || floor === 'right' ? xOf(n) : yOf(n)))
  const way = floor === 'down' || floor === 'right' ? -1 : 1
  return (x, y, gap) => {
    const upright = floor === 'down' || floor === 'up'
    const [along, across] = upright ? [x, y] : [y, x]
    let up = Infinity
    for (const one of lines) {
      const d = (across - one) * way
      if (d >= 0 && d < up) up = d
    }
    if (up === Infinity) up = tall
    if (gap < 3) return c[0]
    if (up < panel) {
      const u = mod(along, 28)
      const edge = u === 0 || up < 3 || up === panel - 1
      if (edge) return w[0]
      const inner = u > 4 && u < 24 && up > 6 && up < panel - 5
      return u === 4 || up === panel - 5
        ? w[0]
        : u === 24 || (up === 6 && u > 4 && u < 24)
          ? w[3]
          : w[inner ? 2 : 1]
    }
    if (up < panel + 3) return up === panel + 1 ? w[3] : w[0]
    if (windows) {
      const k = Math.floor(along / windows.every)
      const a = along - k * windows.every - windows.from
      const b = up - sill
      if (a > -4 && a < windows.wide + 4 && b > -4 && b < glazed + 4) {
        if (a < 0 || a >= windows.wide || b < 0 || b >= glazed)
          return a === -3 || b === glazed + 3 ? w[3] : w[0]
        if (a === windows.wide >> 1 || b === 17) return w[1]
        return glass[a + b < 14 || (a + b > 24 && a + b < 28) ? 1 : 0]
      }
    }
    const s = mod(along, 24)
    const worn = drift(x * 0.021, y * 0.026, 41) > 0.77
    const sign = print ? printed(print, Math.floor(along), Math.floor(up)) : '.'
    if (sign !== '.') return c[sign === '#' ? 3 : 0]
    if (s === 0 || s === 2) return c[worn ? 1 : 2]
    return worn ? faded : c[s > 12 ? 2 : 1]
  }
}

/** Fronts of houses as a wall: one tone for each part, and `behind` where there is no house. */
function fronts(houses, tones, behind) {
  const at = typeof houses === 'function' ? houses : heap(houses)
  const c = palette(tones)
  return (x, y, gap) => {
    const part = at(x, y)
    return part === parts.none ? behind(x, y, gap) : c[part]
  }
}

const earthen = ['#211c39', '#272142', '#2e274b', '#372e55']
const veins = (x, y) => {
  // Seams of old streets, one over the other.
  const v = y + 9 * Math.sin(x * 0.011) + 3 * Math.sin(x * 0.043)
  const n = Math.floor(v / 74)
  const b = v - n * 74
  if (b > 7 || speck(n, Math.floor(x / 210), 6) < 0.35) return -1
  return b < 1 || mod(x + n * 5, 11) < 1 ? 0 : b < 3 ? 3 : 2
}
const earth = wall(earthen, veins)

// The tones of a front: wall, its shade, its light, lines, glass, a lit window, the roof and its tiles.
const dusk = ['#352e54', '#2c2648', '#443b66', '#211c39', '#1a1732', '#c97f56', '#3b2748', '#2b1d3a']
const nearer = ['#3e3560', '#342c52', '#514673', '#272043', '#1c1936', '#e69a63', '#472d50', '#33223f']

// The back of the square: a slope of fallen houses.
const slope = fronts(
  [
    { x: xOf(43), y: yOf(43), turn: 0.4, wide: 124, tall: 124, n: 3, burning: 0.1 },
    { x: xOf(74), y: yOf(46), turn: 3.5, wide: 124, tall: 164, n: 14, burning: 0.08 },
    { x: xOf(48), y: yOf(60), turn: 3.75, wide: 154, tall: 124, n: 7, burning: 0.08 },
    { x: xOf(66), y: yOf(55), turn: 1.25, wide: 124, tall: 84, n: 5, burning: 0.12 },
    { x: xOf(79), y: yOf(58), turn: 0.1, wide: 154, tall: 84, n: 9, burning: 0.1 },
    { x: xOf(58), y: yOf(41), turn: 2, wide: 184, tall: 44, n: 21 },
    { x: xOf(60), y: yOf(60), turn: 0.15, wide: 94, tall: 84, n: 12, burning: 0.15 },
    { x: xOf(42), y: yOf(58), turn: 1, wide: 94, tall: 44, n: 17 },
    { x: xOf(73), y: yOf(40), turn: 0.05, wide: 94, tall: 84, n: 25, burning: 0.12 },
  ],
  dusk,
  earth,
)

// Steep Street: its houses stand on the wall to the left and point to the right.
const steep = fronts(
  [
    { x: xOf(82), y: yOf(6.4), turn: 1, wide: 94, tall: 84, n: 6, burning: 0.2 },
    { x: xOf(82), y: yOf(12.4), turn: 1, wide: 94, tall: 124, n: 41, burning: 0.2 },
    { x: xOf(82), y: yOf(19), turn: 1, wide: 124, tall: 84, n: 13, burning: 0.2 },
  ],
  nearer,
  earth,
)

// Lower Lane: a row of low houses that stayed where they were.
const row = fronts(
  [
    { x: xOf(77), y: yOf(56), turn: 0, wide: 94, tall: 84, n: 31, burning: 0.15 },
    { x: xOf(82.6), y: yOf(56), turn: 0, wide: 64, tall: 124, n: 44, burning: 0.2 },
    { x: xOf(88), y: yOf(56), turn: 0, wide: 94, tall: 84, n: 38, burning: 0.15 },
    { x: xOf(93.7), y: yOf(56), turn: 0, wide: 64, tall: 124, n: 51, burning: 0.2 },
    { x: xOf(99.4), y: yOf(56), turn: 0, wide: 124, tall: 84, n: 56 },
    { x: xOf(107), y: yOf(56), turn: 0, wide: 124, tall: 84, n: 72, burning: 0.1 },
    { x: xOf(114.5), y: yOf(56), turn: 0, wide: 124, tall: 84, n: 73, burning: 0.1 },
  ],
  nearer,
  earth,
)

// The first houses of Market Street lean behind the gate.
const gate = fronts(
  [
    { x: xOf(9), y: yOf(38), turn: 3.9, wide: 124, tall: 84, n: 8, burning: 0.1 },
    { x: xOf(33), y: yOf(40), turn: 0.2, wide: 154, tall: 84, n: 27, burning: 0.12 },
    { x: xOf(16.6), y: yOf(37), turn: 0, wide: 124, tall: 124, n: 4, burning: 0.1 },
  ],
  dusk,
  earth,
)

const stone = ['#292444', '#312b4e', '#3a335a', '#463e69']
// The dial of the Round Room: rings and strokes around its middle, and a brass stud for each hour.
const dial = wall(
  stone,
  (x, y) => {
    const [dx, dy] = [x - xOf(65.5), y - yOf(9)]
    const r = Math.hypot(dx, dy)
    if (Math.abs(r - 118) < 1.5 || Math.abs(r - 92) < 1) return 3
    if (r > 98 && r < 112) {
      const hour = mod((Math.atan2(dy, dx) / Math.PI) * 6 + 0.5, 1) - 0.5
      const off = Math.hypot(((hour * Math.PI) / 6) * 105, r - 105)
      if (off < 6) return off > 4.6 ? 0 : 4
    }
    if (r > 94 && r < 116) {
      const n = mod((Math.atan2(dy, dx) / Math.PI) * 24, 1)
      return Math.min(n, 1 - n) * r < 3 ? 3 : 0
    }
    return r < 92 && Math.abs(mod(r, 23) - 1) < 1 ? 1 : -1
  },
  ['#8f6a68'],
)

// Dressed stone that lies on its side: the courses stand upright.
const turnedStone = wall(['#241f3e', '#2c2648', '#352e54', '#413862'], (x, y) => {
  const col = Math.floor(x / 13)
  const u = mod(x, 13)
  const v = mod(y + mod(col, 2) * 14, 28)
  return u === 0 || v === 0
    ? 0
    : (u === 1 || v === 1) && speck(col, Math.floor(y / 28), 3) < 0.5
      ? 3
      : -1
})

const tiles = wall(
  ['#28304f', '#2f3a5c', '#38466a', '#46587c'],
  (x, y, gap) => {
    if (gap < 4) return 0
    // Tall windows with round heads. Behind them is earth.
    const across = Math.abs(mod(x - xOf(10), 128) - 64)
    const sill = yOf(45.4) - y
    if (sill > -3 && sill < 62 && y > yOf(40)) {
      const half = sill < 36 ? 21 : Math.sqrt(Math.max(0, 21 * 21 - (sill - 36) ** 2))
      if (across < half - 3)
        return across < 1 || mod(sill, 18) < 1 ? 3 : across + sill * 0.5 < 20 ? 5 : 4
      if (across < half || (sill < 0 && across < 25)) return 3
    }
    // A frieze of darker tiles where the water once stood.
    const band = y - yOf(46.5)
    if (band > 0 && band < 14)
      return band < 2 || band > 12 ? 3 : mod(x + (band > 7 ? 7 : 0), 14) < 7 ? 0 : 3
    const missing = speck(Math.floor(x / 10), Math.floor(y / 10), 12)
    if (missing < 0.05) return 0
    return mod(x, 10) === 0 || mod(y, 10) === 0 ? 0 : missing > 0.9 ? 3 : -1
  },
  ['#27495f', '#2f586c'],
)

// Four hundred empty seats, and over them the painted curtains of the boxes.
const seats = palette(['#231a38', '#3a2442', '#4d2d4c', '#6d3f56', '#8a5262'])
function house(x, y) {
  const up = yOf(36) - y
  if (up < 92) {
    const n = Math.floor(up / 13)
    const v = up - n * 13
    const u = mod(x + (n % 2) * 7, 14)
    const round = v > 8 && Math.abs(u - 7) > 11 - v + 3
    if (u === 0 || v === 12 || round) return seats[0]
    return seats[
      v === 11 || (v > 8 && Math.abs(u - 7) === 14 - v) ? 4 : v < 3 ? 1 : n > 4 ? 2 : u < 3 ? 3 : 2
    ]
  }
  const fold = mod(x + 3 * Math.sin(y * 0.03), 17)
  return seats[up < 96 ? 4 : fold < 2 ? 0 : fold < 9 ? 1 : 2]
}

// The flat behind the stage: a night somebody has painted, with a hill and a road.
const scenery = palette(['#241f43', '#2f2a57', '#3d3a6e', '#4b3558', '#c9a58c'])
function flat(x, y) {
  const up = yOf(33) - y
  const u = x - xOf(140)
  if (mod(u, 72) < 2) return scenery[0]
  if (Math.hypot(u - 214, up - 128) < 17) return scenery[4]
  const hill = 40 + 18 * Math.sin(u * 0.021) + 5 * Math.sin(u * 0.07)
  if (up < hill) return scenery[up > hill - 2 ? 4 : Math.abs(u - 150 - up * 1.6) < 14 - up * 0.2 ? 2 : 3]
  return speck(Math.floor(x / 3), Math.floor(y / 3), 9) > 0.992
    ? scenery[4]
    : scenery[up > 110 ? 0 : up > 74 ? 1 : 2]
}

const cupboard = wall(['#2f1d38', '#3f2540', '#4f2d48', '#643a50'], (x, y) => {
  const u = mod(y + 2 * Math.sin(x * 0.05), 15)
  return u < 1 ? 0 : u < 2.4 && speck(Math.floor(y / 15), x >> 6, 2) < 0.5 ? 3 : -1
})

// Books lie on endless boards. On the right half they have been wet.
const spines = palette(['#1d1833', '#4a3049', '#3b3a62', '#5d4658', '#33284a', '#7a5a58'])
function library(x, y) {
  const n = Math.floor((y - yOf(84)) / 24)
  const v = mod(y - yOf(84), 24)
  if (v > 20) return spines[v === 21 ? 5 : v === 22 ? 1 : 0]
  const u = Math.floor((x + 4 * speck(n, 1, 3)) / 7)
  const tall = 10 + Math.floor(speck(u, n, 5) * 9)
  if (speck(u, n, 6) < 0.14 || 20 - v > tall) return spines[0]
  if (mod(x + 4 * speck(n, 1, 3), 7) < 1) return spines[0]
  const one = 1 + Math.floor(speck(u, n, 7) * 4)
  return 20 - v === tall - 3 ? spines[5] : spines[one]
}

// Doors lean against each other as far as one sees, and most of them stand straight.
const doors = palette(['#1d1934', '#2a2344', '#3a2b48', '#33365a', '#463450', '#6b5868'])
function store(x, y, gap) {
  const n = Math.floor(x / 27)
  const lean = Math.round((speck(n, 1, 4) - 0.5) * 10)
  const up = yOf(96) - y
  const u = mod(x, 27) - (up * lean) / 90
  const tall = 78 + Math.floor(speck(n, 2, 4) * 34)
  if (up > tall || u < 1 || u > 24 || speck(n, 5, 4) < 0.12) return earth(x, y, gap)
  if (u < 2 || u >= 24 || up > tall - 2) return doors[5]
  const [a, b] = [Math.floor(u), up % 36]
  const tone = 2 + Math.floor(speck(n, 3, 4) * 3)
  if (a > 5 && a < 21 && b > 6 && b < 30)
    return doors[a === 6 || b === 29 ? 0 : a === 20 || b === 7 ? 5 : tone - 1]
  return a === 21 && up > 36 && up < 40 ? doors[5] : doors[tone]
}

const plum = ['#33233f', '#3e2a4b', '#483155', '#6d4a66']
const wood = ['#2d1c38', '#4b2e47', '#5a3850', '#8a5a5c']

const three = papered({ ...houses.three, windows: houses.three, tones: ['#3a2a44', '#48334e', '#523a57', '#7d5a68'], wood, print: prints.lozenge }) // prettier-ignore
const post = papered({ ...houses.post, windows: houses.post, tones: ['#3b2b3f', '#4b3648', '#573f50', '#86625e'], wood, tall: 200, print: prints.envelope }) // prettier-ignore
const eleven = papered({ ...houses.eleven, windows: houses.eleven, tones: ['#262b46', '#2f3753', '#38425f', '#586a80'], wood, print: prints.umbrella }) // prettier-ignore
const school = papered({ ...houses.school, windows: houses.school, tones: ['#2b3547', '#364455', '#405061', '#5f7478'], wood, panel: 40, tall: 400, print: prints.apple }) // prettier-ignore
const inn = papered({ ...houses.inn, windows: houses.inn, tones: ['#3a2740', '#4a3047', '#573a4e', '#8a5f5a'], wood, panel: 30, print: prints.jug }) // prettier-ignore
const quiet = papered({ floor: 'down', storeys: [94], tones: ['#2f2a49', '#363053', '#3d365c', '#4d4570'], wood: ['#231c38', '#332a4c', '#3b3156', '#574a72'], print: prints.ears }) // prettier-ignore
const four = papered({ floor: 'down', storeys: [19], tones: ['#2d3150', '#363b5c', '#3f4669', '#6b7090'], wood, print: prints.star }) // prettier-ignore
const kitchen = papered({ floor: 'down', storeys: [50], tones: ['#4a3042', '#5c3c4a', '#6a4750', '#a37462'], wood, panel: 16, print: prints.sprig }) // prettier-ignore
const shop = papered({ ...houses.shop, windows: houses.shop, tones: ['#2f2747', '#392f53', '#43385e', '#695779'], wood, panel: 26, print: prints.moth }) // prettier-ignore

/**
 * Which wall is where: columns and rows, the later one wins. Everywhere else there is earth.
 *
 * @type {[number, number, number, number, (x: number, y: number, gap: number) => number][]}
 */
const places = [
  [40, 20, 80, 55, slope],
  [0, 23, 39, 40, gate],
  [
    80,
    32,
    87,
    35,
    fronts([{ x: xOf(88), y: yOf(34), turn: 3, wide: 124, tall: 124, n: 6 }], nearer, earth),
  ],
  [74, 43, 119, 55, row],
  [6, 2, 31, 18, eleven],
  [49, 0, 80, 19, dial],
  [81, 0, 91, 23, steep],
  [89, 3, 109, 16, three],
  [120, 0, 153, 17, school],
  [110, 13, 122, 19, four],
  [88, 22, 113, 37, post],
  [104, 19, 109, 21, wall(plum)],
  [120, 20, 137, 36, house],
  [138, 20, 158, 33, flat],
  [141, 34, 156, 37, wall(plum)],
  [4, 40, 41, 58, tiles],
  [22, 60, 27, 62, tiles],
  [105, 44, 117, 50, kitchen],
  [120, 41, 151, 56, shop],
  [4, 64, 62, 73, turnedStone],
  [92, 58, 112, 74, cupboard],
  [121, 63, 157, 76, inn],
  [10, 85, 26, 94, quiet],
  [82, 84, 119, 96, library],
  [120, 82, 158, 96, store],
]

const cols = 160
const rows = 100
const which = new Uint8Array(cols * rows)
for (const [n, [c0, r0, c1, r1]] of places.entries())
  for (let r = r0; r <= Math.min(r1, rows - 1); r++)
    which.fill(n + 1, r * cols + c0, r * cols + Math.min(c1 + 1, cols))

/** The wall behind every room, looked up by place. */
export const back = {
  tone(x, y, gap) {
    const c = Math.max(0, Math.min(cols - 1, Math.floor((x - xOf(0)) / 16)))
    const r = Math.max(0, Math.min(rows - 1, Math.floor((y - yOf(0)) / 16)))
    const n = which[r * cols + c]
    return n ? places[n - 1][4](x, y, gap) : earth(x, y, gap)
  },
}

export { front }
