import { backing } from '../../kit/paint/matter.js'
import { drift, speck, tint } from '../../kit/paint/raster.js'
import { col0, row0 } from '../squares.js'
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

const trunk = wood(['#1d1530', '#251a37', '#2e203e', '#382745'], '#8d4c47', 0)
const hollow = wood(['#1d1530', '#271b38', '#322240', '#3f2a47'], '#d48a59', 0.16)
const market = wood(['#2a1a35', '#38213d', '#472a44', '#563349'], '#d48a59', 0.03)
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
  [95, 14, 105, 24, market],
  [94, 26, 105, 35, market],
  [96, 39, 103, 42, market],
  [94, 62, 118, 73, roots],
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
