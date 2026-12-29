import { ink, peach, cream } from '../../../art/brush.js'
import { emit } from '../../../lighting/lights.js'
import { still } from '../../kit/paint/decor.js'

// A lamp on an iron foot with a chain to pull. Which of them burn is kept as a row of letters in the save.
const rest = 0.5
const R = Math.round

const shades = [false, true].map((lit) =>
  still(34, 62, ({ d }) => {
    d(ink, 7, 57, 20, 5)
    d('#5d4a55', 8, 58, 18, 3)
    d('#b0805a', 8, 58, 11, 1)
    d(ink, 14, 20, 6, 38)
    d('#6b4d58', 15, 20, 4, 38)
    d('#b0805a', 15, 20, 1, 38)
    d(ink, 12, 42, 10, 4)
    d('#c57351', 13, 43, 8, 2)
    // The shade is cut from four boards, like everything here a little too square.
    d(ink, 3, 2, 28, 20)
    d(lit ? '#ed965b' : '#4b3a52', 4, 3, 26, 18)
    d(lit ? '#ffcc87' : '#5d4a55', 7, 5, 20, 14)
    if (lit) d(cream, 11, 7, 12, 10)
    d('#8a4d45', 4, 3, 26, 2)
    d(peach, 4, 3, 17, 1)
    d('#8a4d45', 4, 19, 26, 2)
    for (const x of [4, 16, 29]) d('#8a4d45', x, 3, 1, 18)
    d(ink, 12, 0, 10, 3)
    d('#c57351', 13, 1, 8, 1)
  }),
)

const net = still(34, 26, ({ d }) => {
  for (let v = 0; v < 26; v += 4)
    for (let u = (v / 4) % 2 ? 0 : 3; u < 34; u += 6) {
      d('#e9dfc4', u, v, 3, 1)
      d('#e9dfc4', u + 3, v + 1, 1, 3)
    }
  d('#e9dfc4', 0, 25, 34, 1)
})

const bright = (it) => (it.lit ? 1 - (it.cover ?? 0) : 0)
const height = 50

const kind = {
  reach: 11,
  touchedBy: { bobbin: true, key: true },
  acceptsTool: (it, w) => !!it.letter && w.time - it.pulled >= rest,
  toolPoint: (it) => ({ x: it.x + 9, y: it.y - 20 }),
  layer: -1,
  sign: { x: 0, y: -4 },
  start(it, w) {
    it.lit = !it.letter || it.land.kept.lamps.includes(it.letter)
    it.pulled = -9
    it.cover = it.covered ? 1 : 0
    if (it.letter) w.set(it.land, it.name, it.lit)
  },
  prompt: (it) => (it.letter ? 'Pull' : null),
  use(it, w) {
    if (w.time - it.pulled < rest) return null
    it.pulled = w.time
    it.lit = !it.lit
    w.noise('chain', it.x + 9, it.y - 22, { pitch: it.lit ? 1 : 0.72, volume: 0.55 })
    const others = it.land.kept.lamps.replace(it.letter, '')
    it.land.kept.lamps = it.lit ? others + it.letter : others
    w.set(it.land, it.name, it.lit)
    return 'operate'
  },
  light: (it) => (it.lit ? { x: it.x, y: it.y - height, radius: it.radius } : null),
  paint(it, b, w) {
    const [x, y] = [R(it.x), R(it.y)]
    const shine = bright(it)
    shades[shine > 0.5 ? 1 : 0](b.ctx, x, y)
    if (it.netted) net(b.ctx, x, y - 38)
    if (it.letter) {
      const down = !w.reduced && w.time - it.pulled < 0.2 ? 5 : 0
      for (let v = 0; v < 18 + down; v += 3) b.d(v % 2 ? '#b0805a' : peach, x + 9, y - 40 + v, 1, 2)
      b.d(ink, x + 7, y - 22 + down, 5, 5)
      b.d(peach, x + 8, y - 21 + down, 3, 3)
    }
    if (shine) emit(b.ctx, x, y - height, it.radius, 0xffc07a, shine)
  },
}

/**
 * - `letter` how it is written down in the save; without one it has no chain and always burns
 * - `radius` in pixels. The blocks round it are sharp an eighth farther
 * - `netted` nothing can sit on it
 * - `covered` something sits on it from the beginning and it gives no light: see `it.cover`
 *
 * While it burns the signal of its own name is on.
 *
 * @param {{ id: string, letter?: string, radius: number, netted?: boolean, covered?: boolean } & Record<string, any>} options
 */
export const pullLamp = (options) => ({ kind, w: 20, h: 62, always: true, ...options })
