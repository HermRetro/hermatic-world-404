// The sheet itself: white paper with an inked floor in front, black paper behind. Both are one piece, so
// one material and one wall answer for both sides and ask only on which side of the fold they are.
import { drift, speck, tint } from '../../kit/paint/raster.js'
import { fromWindow } from './frames.js'
import { across, corner, down, fold, picture, puddle, sheet } from './places.js'
import { gap } from './torn.js'

const ink = tint('#11172f')
const inkEdge = tint('#2b2a4d')
const white = ['#fffdf2', '#faf6e8', '#f4efdf', '#e9e4d4', '#d3cdc2', '#b9b4b0'].map((one) => tint(one))
const black = ['#05070f', '#080b18', '#0b0f22', '#0e1530', '#171c38'].map((one) => tint(one))
const rim = tint('#b9b4b0')
const under = tint('#4a4a5c')
const layer = tint('#262c4e')

// Below the inked floor the margin of the sheet, a little darker the deeper it goes.
function margin(x, y, up) {
  const swell = up + Math.round(1.2 * Math.sin(x * 0.05) + speck(x, y >> 1, 4) * 2.4)
  if (up < 2 || (up === 2 && speck(x, y, 8) < 0.07)) return ink
  if (swell < 9) return white[2]
  if (swell < 22) return white[3]
  // Fibres, all lying one way.
  return speck(x >> 3, y, 9) < 0.06 ? white[5] : white[4]
}

// The back is many leaves lying on each other. One sees their edges, close together near the surface.
function leaves(x, y, up, side) {
  if (up === 0 || side === 0) return rim
  if (up === 1) return under
  const wave = Math.round(3 * Math.sin(x * 0.021 + y * 0.004) + 1.5 * Math.sin(x * 0.067))
  const deep = Math.min(up, side + 6)
  const lie = up + wave
  if (deep < 58 && lie % 11 === 0 && drift(x * 0.03, y * 0.2, 6) > 0.3 + deep * 0.006)
    return deep < 26 ? layer : black[4]
  return deep < 16 ? black[2] : black[1]
}

const paper = {
  soft: true,
  deep: '#0b0f22',
  tone: (x, y, up, below, side) => (x >= fold ? margin(x, y, up) : leaves(x, y, up, side)),
}

// A stamp has teeth all round. Four pixels stand and four are punched out.
const card = {
  soft: false,
  deep: '#f4efdf',
  tone(x, y, up, below, side) {
    const edge = Math.min(up, below, side)
    const along = Math.min(up, below) < 4 && Math.min(up, below) <= side ? x : y - 4
    const hollow = (along >> 2) % 2 !== 0
    if (edge < 3 && hollow) return edge === 2 ? ink : 0
    if (edge === 0) return ink
    if (edge < 4) return (along & 3) === 0 || (along & 3) === 3 ? ink : white[0]
    return speck(x, y, 12) < 0.012 ? white[4] : white[1]
  },
}

// Whatever is only ink: the roof of the House, the wardrobe behind.
const drawn = {
  soft: false,
  deep: '#11172f',
  tone(x, y, up, below, side) {
    if (x < fold) return Math.min(up, below, side) === 0 ? white[3] : black[1]
    if (up < 2) return inkEdge
    const course = Math.floor((y - 4) / 7)
    if ((y - 4) % 7 === 6) return speck(x >> 1, course, 5) < 0.8 ? white[4] : ink
    return (x + (course % 2) * 6) % 12 === 0 && (y - 4) % 7 > 1 ? white[4] : ink
  },
}

const grain = ['#d48a59', '#8a4a50', '#6d3945', '#472a3c', '#33203a', '#1b1430'].map((one) => tint(one))

// Long boards, laid along the scaffolding. `turn` sets them upright.
const boarded = (turn) => (x, y, up, below, side) => {
  const [a, b] = turn ? [y, x] : [x, y - 4]
  const row = Math.floor(b / 8)
  const v = ((b % 8) + 8) % 8
  const long = 104 + Math.floor(speck(row, 2, 15) * 5) * 16
  const u = (((a + Math.floor(speck(row, 1, 14) * 90)) % long) + long) % long
  const lit = turn ? side === 0 : up === 0
  if (lit) return grain[turn ? 1 : 0]
  if (v === 7 || u === 0) return grain[5]
  if ((u === 3 || u === long - 3) && v === 3) return grain[1]
  if (v === 0) return grain[2]
  return drift(a * 0.05, row * 5 + v * 0.7, 16) > 0.66 ? grain[4] : grain[3]
}

// The round rods the sheet hangs from and is weighed down with.
function rod(x, y) {
  const v = (((y - 4) % 16) + 16) % 16
  const ring = ((x % 160) + 160) % 160
  if (v === 0 || v === 15) return grain[5]
  if (ring < 6) return ring === 0 || ring === 5 ? grain[5] : grain[v < 5 ? 0 : 1]
  if (v < 3) return grain[1]
  return grain[v < 7 ? 2 : v < 12 ? 3 : 4]
}
const roofed = (x) => x >= fold && x < across(sheet.right)
const along = boarded(false)

export const materials = {
  1: paper,
  // The slopes of the roof are written with the same signs as those of the scaffolding.
  2: {
    soft: false,
    deep: '#33203a',
    tone: (x, ...rest) => (roofed(x) ? drawn.tone(x, ...rest) : along(x, ...rest)),
  },
  3: card,
  4: { soft: false, deep: '#33203a', tone: rod },
  5: { soft: false, deep: '#33203a', tone: boarded(true) },
  6: drawn,
}
/** Only the paper itself rolls. Everything else on the sheet is made and keeps its corners. */
export const natural = new Set([1])

const [left, top, right, bottom] = [
  across(picture.left),
  down(picture.top),
  across(picture.right),
  down(picture.bottom),
]
const yellow = ['#fff3bb', '#fbeaa9', '#e3cf92'].map((one) => tint(one))

const bright = tint('#ffffff')
const both = (list) => list.flatMap((one) => [one, one + 1])
const creases = { x: both([across(123), across(146)]), y: both([down(20), down(39)]) }

function front(x, y) {
  if (x >= left && x < right + 3 && y >= top && y < bottom + 3) {
    if (x < right && y < bottom) {
      const edge = x === left || x === right - 1 || y === top || y === bottom - 1
      return edge ? yellow[2] : yellow[y > top + 180 || x > right - 12 ? 1 : 0]
    }
    if (x >= left + 3 && y >= top + 3) return white[4]
  }
  if (standing(x - fold, y)) return ink
  // Once it lay folded in a drawer: a shadow and a light along every crease.
  for (const n of [creases.x.indexOf(x), creases.y.indexOf(y)])
    if (n >= 0 && speck(x >> 2, y >> 2, 17) < 0.86) return n % 2 ? bright : white[2]
  return worn(2 * fold - 1 - x, y)
}

// Where the leaves behind have come away the sheet is thinner, and a little of the dark comes through it. The
// holes that light falls through behind are dots in front: it is one sheet.
function worn(x, y) {
  if (pricked(x, y)) return white[4]
  const far = gap(x, y)
  if (far >= 12) return white[0]
  if (far >= 0) return speck(x >> 1, y >> 1, 18) < 0.24 * (1 - far / 12) ? white[1] : white[0]
  if (far > -1.6) return speck(x >> 2, y >> 2, 19) < 0.7 ? white[2] : white[1]
  return speck(x >> 3, y, 20) < 0.02 ? white[2] : white[1]
}

// Water is thin. What stands in the lowest place is ink in front and white behind, down to the ground.
const pool = { left: 16 * (puddle.left - 1 - sheet.left), right: 16 * (puddle.right + 2 - sheet.left) }
const standing = (far, y) => far >= pool.left && far < pool.right && y >= down(puddle.row) + 3

// The same creases from behind. Through them, and through pinpricks, comes a little of the light in front.
const mirrored = creases.x.map((x) => 2 * fold - 1 - x)
const prick = ['#8f8c94', '#e3cf92', '#5b5b66'].map((one) => tint(one))

function pricked(x, y) {
  const [i, j] = [Math.floor(x / 44), Math.floor(y / 44)]
  if (speck(i, j, 51) > 0.34) return 0
  const [u, v] = [Math.floor(speck(i, j, 52) * 40), Math.floor(speck(i, j, 53) * 40)]
  return x - i * 44 === u && y - j * 44 === v ? prick[Math.floor(speck(i, j, 54) * 3)] : 0
}

// Where the paper has come away one sees the leaves below it, each a little bluer, each with a rough edge.
const torn = ['#5d5c84', '#363d6e', '#272d54'].map((one) => tint(one))
const deeper = ['#161c40', '#0f1430'].map((one) => tint(one))

function layers(x, y) {
  const far = gap(x, y)
  if (far >= 60) return null
  if (far < 0) return 0
  if (far < 1.6) return torn[0]
  const second = far - 9 - 13 * drift(x * 0.05, y * 0.05, 63)
  if (second < 0) return second > -1.5 ? torn[1] : grained(x, y, deeper[0])
  const third = second - 7 - 16 * drift(x * 0.04, y * 0.04, 64)
  return third < 0 ? (third > -1.4 ? torn[2] : grained(x, y, deeper[1])) : null
}
const grained = (x, y, tone) => (speck(x >> 2, y, 65) < 0.03 ? torn[2] : tone)

// Closed shutters let out a little light, and it lies on the paper round them in two steps.
const halo = ['#171938', '#0f132a'].map((one) => tint(one))

function behind(x, y) {
  const under = layers(x, y)
  if (under !== null) return under
  if (standing(fold - 1 - x, y)) return white[3]
  const light = pricked(x, y)
  if (light) return light
  if ((mirrored.includes(x) || creases.y.includes(y)) && speck(x >> 2, y >> 2, 17) < 0.86) return layer
  // Laid paper: one sees the wires it dried on, close together, and across them a few far apart.
  const laid = ((y % 5) + 5) % 5 === 0 || ((x % 96) + 96) % 96 === 0
  const wire = laid && speck(x >> 2, y, 42) < 0.8
  const round = fromWindow(x - corner[0], y - corner[1]) + 5 * drift(x * 0.09, y * 0.09, 66)
  if (round < 24) return halo[round < 13 ? 0 : 1]
  return black[wire ? 2 : 1]
}

const [near, end] = [across(30), across(sheet.right)]

/** The wall behind everything on the sheet: the sheet. Beside it is only the sky. */
export const back = {
  pattern: null,
  tone: (x, y) => (x < near || x >= end ? 0 : x >= fold ? front(x, y) : behind(x, y)),
}
