import { ink, peach } from '../../../../art/brush.js'
import { walls } from '../../look.js'
import { dots, haze } from '../../look/dots.js'
import { blockAt, corner } from '../../lattice.js'
import { coarse } from '../../rooms/index.js'

// Luz has two pairs of spectacles, and the upper one she lends to whoever brought her letter. Through it the hill
// is what it is on the stamps: twenty dots across, ten down, and one of them is black and white.
const R = Math.round
const block = 32
const shortest = 0.35

const hexes = new Map()
const hexOf = (n) => {
  if (!hexes.has(n))
    hexes.set(
      n,
      '#' +
        [n & 255, (n >> 8) & 255, (n >> 16) & 255]
          .map((one) => one.toString(16).padStart(2, '0'))
          .join(''),
    )
  return hexes.get(n)
}
const evening = ['#232a5a', '#4a3a62', '#694459', '#9b5650', '#c57351', '#ed965b', '#ffcc87', '#ffe0a0']

let painters = null
function toneAt(col, row, high) {
  painters ??= [dots(0), haze(walls, 0)]
  const sign = coarse[row * 2]?.[col * 2] ?? ':'
  if (sign === ':') return evening[Math.max(0, Math.min(7, Math.floor(high * 8)))]
  const [x, y] = [corner[0] + col * block + 16, corner[1] + row * block + 16]
  return hexOf(sign === '.' ? painters[1].tone(x, y, 64) : painters[0].tone(x, y, 16))
}

/** @param {any} b */
const pair = ({ d }, x, y) => {
  for (const u of [-8, 1]) {
    d(ink, x + u, y - 7, 8, 7)
    d('#97f5e7', x + u + 1, y - 6, 6, 5)
    d('#d6f0e0', x + u + 1, y - 6, 2, 2)
  }
  d('#c98446', x - 1, y - 5, 3, 1)
  d(peach, x - 9, y - 6, 1, 2)
  d(peach, x + 9, y - 6, 1, 2)
}

const kind = {
  layer: 2,
  reach: 14,
  start: (it) => (it.worn = null),
  prompt: (it, w) => (w.meets(it) && it.worn === null ? 'Look' : null),
  // In light she would take the bench instead, or talk.
  use(it, w) {
    it.worn = w.time
    w.noise('lens-click', it.x, it.y - 20)
    return 'operate'
  },
  push(it, w, h, input) {
    if (it.worn === null) return
    const away = Math.abs(h.x - it.x) > 60 || !!h.ride
    if (!away && (input.holdUse || w.time - it.worn < shortest)) return
    it.worn = null
    w.noise('lens-tap', h.x, h.y - 20)
  },
  paint(it, b, w) {
    if (w.meets(it) && it.worn === null) pair(b, R(it.x), R(it.y) - it.up)
  },
  near(it, b, w) {
    if (it.worn === null) return
    const { ctx } = b
    const view = ctx.getTransform()
    const [x0, y0] = [-view.e, -view.f]
    const [wide, high] = [ctx.canvas.width, ctx.canvas.height]
    const [c0, r0] = blockAt(x0, y0)
    const [c1, r1] = blockAt(x0 + wide, y0 + high)
    for (let row = r0; row <= r1; row++)
      for (let col = c0; col <= c1; col++)
        b.d(
          toneAt(col, row, (row - r0) / (r1 - r0)),
          corner[0] + col * block,
          corner[1] + row * block,
          block,
          block,
        )
    const lamp = (one) => {
      const [col, row] = blockAt(one.x, one.y - 8)
      b.d('#ffdf85', corner[0] + col * block, corner[1] + row * block, block, block)
    }
    for (const one of w.awake) if (one.lit && one.kind.light && w.sideOf(one)) lamp(one)
    const [col, row] = blockAt(w.hero.x, w.hero.y - 8)
    const [u, v] = [corner[0] + col * block, corner[1] + row * block]
    b.d('#ffffff', u, v, block, block / 2)
    b.d('#05070f', u, v + block / 2, block, block / 2)
    rims(b, x0, y0, wide, high)
  },
}

// Two round glasses, as large as they are for whoever wears them.
function rims({ d }, x, y, wide, high) {
  const ray = R(high * 0.62)
  for (let v = 0; v < high; v += 2) {
    const reach = Math.sqrt(Math.max(0, 1 - ((v - high / 2) / ray) ** 2)) * ray
    const [a, b] = [R(wide * 0.27), R(wide * 0.73)]
    const cut = [
      [0, a - reach],
      [a + reach, b - reach],
      [b + reach, wide],
    ]
    for (const [from, to] of cut) if (to > from) d('#0a0e20', x + R(from), y + v, R(to - from), 2)
  }
}

/** The upper pair, on the bench, once `when` holds. `up` pixels over the ground. */
export const spectacles = (options) => ({
  id: 'spectacles',
  kind,
  w: 20,
  h: 30,
  up: 24,
  free: true,
  ...options,
})
