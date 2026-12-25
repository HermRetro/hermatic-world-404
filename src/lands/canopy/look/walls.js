import { backing } from '../../kit/paint/matter.js'
import { drift, speck, tint } from '../../kit/paint/raster.js'
import { col0, row0, xOf, yOf } from '../squares.js'
import { colOf, rowOf } from '../../kit/tiles.js'

// The wall behind the open squares goes by the place: inside a trunk one sees old wood, in the crown leaves,
// where somebody lives boards.
const inks = (list) => list.map((one) => tint(one))

/** The inside of a tree: soft upright folds, and thin cracks where it is still day outside. */
function wood(tones, crack, share) {
  const c = inks(tones)
  const light = tint(crack)
  return {
    tone(x, y, far) {
      const bend = 7 * Math.sin(y * 0.016) + 3 * Math.sin(y * 0.05 + 2)
      const n =
        drift((x + bend) * 0.11, y * 0.012, 25) * 0.7 + drift((x + bend) * 0.36, y * 0.02, 26) * 0.3
      const [i, j] = [Math.floor(x / 9), Math.floor(y / 58)]
      const v = y - j * 58
      if (
        far > 5 &&
        speck(i, j, 27) < share &&
        Math.round(x + bend * 0.3) % 9 === 4 &&
        v < 14 + 30 * speck(i, j, 28)
      )
        return light
      const level = Math.min(1, 0.35 + far / 44) * n * 1.5
      return c[Math.max(0, Math.min(c.length - 1, Math.floor(level * c.length)))]
    },
  }
}

/** Leaves seen from inside a crown, with evening in a few gaps. */
const bower = {
  tone(x, y, far) {
    const row = Math.floor(y / 13)
    const u = (((x + (row % 2) * 9) % 18) + 18) % 18
    const v = y - row * 13
    const bow = 5 - Math.sqrt(Math.max(0, 81 - (u - 9) ** 2)) * 0.5
    const n = drift(x * 0.03, y * 0.04, 29)
    if (far > 8 && n > 0.76 && v < bow) return gold
    const tone = (v < bow ? 0 : v < bow + 2 ? 2 : 1) + (far > 22 && n > 0.45 ? 1 : 0)
    return green[Math.min(3, tone)]
  },
}
const green = inks(['#0f2530', '#143139', '#1b4242', '#235049'])
const gold = tint('#a8794f')

/** Boards on end, a rail at the height of a hand. */
function panels(tones, joint, rail) {
  const c = inks(tones)
  const [gap, bar] = inks([joint, rail])
  return {
    tone(x, y, far) {
      const u = ((x % 13) + 13) % 13
      if (!u) return gap
      if ((((y - 4) % 80) + 80) % 80 === 46 && far > 6) return bar
      const n = drift(Math.floor(x / 13) * 3.7, y * 0.02, 24)
      return c[Math.floor(n * 2.99 * Math.min(1, 0.5 + far / 40))]
    },
  }
}

/** Big Aunt from inside: whoever hollowed her out went through her years, one after the other, to the first. */
function years(col, row, tones, line) {
  const c = inks(tones)
  const seam = tint(line)
  const [cx, cy] = [xOf(col), yOf(row)]
  return {
    tone(x, y, far) {
      const [u, v] = [x - cx, (y - cy) * 1.08]
      const a = Math.atan2(v, u)
      const d = Math.hypot(u, v) + 5 * Math.sin(a * 3 + 1) + 3 * Math.sin(a * 5) + 1.5 * Math.sin(a * 11)
      // Good years are broad and bad ones thin.
      const n = Math.floor(d / 22)
      const own = d - n * 22
      const cut = 8 + 9 * speck(n, 5, 36)
      if (own < 1.2 || Math.abs(own - cut) < 0.7) return seam
      // Two old cracks from the middle outwards.
      for (const [k, way] of [[1, 0.7], [2, 2.5], [3, 4.4]])
        if (d > 16 * k && Math.abs((((a - way + 9.42) % 6.283) - 3.1416) * d) < 1.4 - d * 0.004) return seam
      const light = Math.min(1, 0.3 + far / 40) * (0.55 + 0.45 * speck(n, own > cut ? 1 : 0, 37))
      return c[Math.max(0, Math.min(c.length - 1, Math.floor(light * c.length)))]
    },
  } // prettier-ignore
}

/** The Fork from inside: dark, and the evening comes in through the holes of a woodpecker, row over row. */
function pecked(tones, light, rim) {
  const own = wood(tones, light, 0)
  const [day, edge] = [tint(light), tint(rim)]
  return {
    tone(x, y, far) {
      const j = Math.floor(y / 34)
      const i = Math.floor((x + (j % 2) * 13) / 26)
      const u = x + (j % 2) * 13 - (i + 0.5) * 26
      const v = y - (j + 0.5) * 34 + 5 * speck(i, j, 34)
      const d = Math.hypot(u, v * 0.86)
      if (speck(i, j, 33) < 0.46 && far > 7) {
        if (d < 3.4) return day
        if (d < 4.8) return edge
      }
      return own.tone(x, y, far)
    },
  }
}

/** Pigeonholes, as many as the wall has room for, and in most of them something folded that waits. */
const holes = (() => {
  const [frame, light, dark] = inks(['#4a2f42', '#6d4a4c', '#1a1230'])
  const cloth = [['#6b4a5c', '#8a6570'], ['#37506a', '#4f7085'], ['#7a4a45', '#a0675a'], ['#4a5a4c', '#66785a']].map(inks) // prettier-ignore
  const [tag, string] = inks(['#c9a878', '#a45658'])
  const [wide, high] = [30, 24]
  return {
    tone(x, y, far) {
      if (far < 5 + 4 * drift(x * 0.1, y * 0.1, 38)) return dark
      const j = Math.floor(y / high)
      const i = Math.floor(x / wide)
      const [u, v] = [x - i * wide, y - j * high]
      if (v < 3) return v ? frame : light
      if (u < 3) return u ? frame : light
      const what = speck(i, j, 39)
      const [shade, face] = cloth[Math.floor(speck(i, j, 40) * 4)]
      const deep = far < 16 ? dark : null
      // A label hangs from the board over every hole that is taken.
      if (what > 0.25 && v < 9 && u > 14 && u < 21) return deep ?? (v < 5 ? string : tag)
      if (what < 0.25) return dark
      if (what < 0.72) {
        // Folded, one on the other.
        const tall = 6 + Math.floor(what * 14)
        if (v > high - tall && u > 6 && u < 26) return deep ?? ((high - v) % 4 ? face : shade)
      } else if (what < 0.86) {
        const d = Math.hypot(u - 14, v - 17)
        if (d < 6) return deep ?? (d > 3.5 && d < 4.6 ? dark : face)
      } else if (u > 8 && u < 23 && v > 11 && (u - v) % 5) return deep ?? shade
      return dark
    },
  }
})()

const trunk = wood(['#1d1530', '#251a37', '#2e203e', '#382745'], '#8d4c47', 0)
const hollow = wood(['#1d1530', '#271b38', '#322240', '#3f2a47'], '#d48a59', 0.16)
const rings = ['#2c1833', '#3b203b', '#4d2b42', '#603648', '#70414a']
const loft = years(99.5, 20, rings, '#28162f')
const market = years(99.5, 32, rings, '#28162f')
const pecks = pecked(['#241c3c', '#2d2344', '#372c4e', '#423558'], '#ffbe74', '#8d5a5a')
const roots = backing({ tones: ['#1f1530', '#291b36', '#35233d', '#402b42'], reach: 26 })
const cellar = backing({ tones: ['#2b1a30', '#382135', '#472a38', '#55333b'], reach: 20 })
const home = panels(['#43273f', '#4f2d43', '#5b3446'], '#2a1c33', '#8d4c47')
const resin = backing({ tones: ['#7a3f35', '#a85f3b', '#d48a45', '#ffbe64'], reach: 12 })

// Columns and rows of the land, both ends included; the first that fits counts.
/** @type {[number, number, number, number, { tone: Function }][]} */
const places = [
  [57, 42, 59, 45, resin],
  [22, 0, 40, 9, bower],
  [44, 9, 59, 79, hollow],
  [4, 22, 13, 28, home],
  [187, 24, 196, 35, home],
  [187, 49, 197, 54, home],
  [95, 14, 105, 24, loft],
  [94, 26, 105, 35, market],
  [96, 39, 103, 42, market],
  [106, 62, 118, 73, holes],
  [94, 62, 105, 73, roots],
  [134, 17, 145, 35, pecks],
  [18, 72, 27, 77, cellar],
]

export const walls = {
  tone(x, y, far) {
    const [c, r] = [colOf(x) - col0, rowOf(y) - row0]
    for (const [a, b, d, e, wall] of places)
      if (c >= a && c <= d && r >= b && r <= e) return wall.tone(x, y, far)
    return trunk.tone(x, y, far)
  },
}
