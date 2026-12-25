import { cream, ink } from '../../../art/brush.js'

// A card that lies on the floor and unfolds when somebody comes: first the back, then what stands in front of it.
// It folds up again behind her. E changes what is in it, for whoever made it could not decide either.
const R = Math.round
const [white, low, blue, deep, warm, gold] = [
  '#a9cdf0',
  '#8fa9cc',
  '#2f649c',
  '#234a83',
  '#c9747a',
  '#ffcc87',
]
const scenes = [
  // A castle with a flag.
  ({ d }, x, y, u) => {
    for (const [a, wide, high] of [
      [-20, 9, 24],
      [-8, 16, 17],
      [11, 9, 28],
    ]) {
      const h = R(high * u)
      d(ink, x + a - 1, y - h - 1, wide + 2, h + 1)
      d(cream, x + a, y - h, wide, h)
      d(low, x + a + wide - 3, y - h, 3, h)
      for (let n = 0; n < wide; n += 4) d(ink, x + a + n + 2, y - h - 1, 2, 3)
      if (h > 12) d(ink, x + a + (wide >> 1) - 1, y - h + 6, 3, 4)
    }
    if (u < 0.9) return
    d(ink, x + 15, y - 37, 1, 9)
    d(warm, x + 16, y - 37, 6, 4)
  },
  // Three trees and a moon behind them.
  ({ d, disk }, x, y, u) => {
    disk(ink, x + 9, y - R(24 * u), 8)
    disk(gold, x + 9, y - R(24 * u), 7)
    for (const [a, high] of [
      [-15, 25],
      [-3, 19],
      [15, 23],
    ])
      for (let v = 0; v < R(high * u); v++) {
        const half = R(((v % 9) + 2 + v / 5) * 0.8)
        d(ink, x + a - half - 1, y - R(high * u) + v, 2 * half + 3, 1)
        d(v % 9 < 2 ? white : '#4a9392', x + a - half, y - R(high * u) + v, 2 * half + 1, 1)
      }
  },
  // A ship on two waves.
  ({ d }, x, y, u, w, t) => {
    const rock = w.reduced ? 0 : R(1.4 * Math.sin(t * 2))
    const h = R(12 * u)
    d(ink, x, y - h - 17, 2, 17)
    for (let v = 0; v < 13 * u; v++) d(v ? cream : ink, x + 2, y - h - 16 + v, 1 + v, 1)
    for (let v = 0; v < 13 * u; v++)
      d(v ? white : ink, x - 2 - (v >> 1), y - h - 14 + v, 1 + (v >> 1), 1)
    for (let v = 0; v < 8; v++) {
      d(ink, x - 16 + v, y - h - 1 + v + rock, 34 - 2 * v, 1)
      if (v) d(v < 3 ? gold : warm, x - 15 + v, y - h - 1 + v + rock, 32 - 2 * v, 1)
    }
    for (let a = -22; a < 23; a++) {
      const v = R(3 * Math.sin(a * 0.45 + (w.reduced ? 0 : t * 1.5)) + 6 * u)
      d(blue, x + a, y - v, 1, v)
      d(white, x + a, y - v)
    }
  },
]

const kind = {
  layer: 0,
  reach: 14,
  start(it) {
    it.out = 0
    it.n = it.first ?? 0
    it.turned = -9
  },
  prompt: (it) => (it.out > 0.9 ? 'Turn' : null),
  wants: () => null,
  use(it, w) {
    it.turned = w.time
    w.noise('flap', it.x, it.y)
    return 'operate'
  },
  step(it, w, dt) {
    const h = w.hero
    const near = Math.abs(h.x - it.x) < 74 && Math.abs(h.y - it.y) < 40
    const turning = w.time - it.turned < 0.45
    if (it.turned > 0 && !turning) {
      it.n = (it.n + 1) % scenes.length
      it.turned = -9
    }
    const goal = near && !turning ? 1 : 0
    if (goal && !it.up) w.noise('paper-out', it.x, it.y, { soft: true })
    if (!goal && it.up) w.noise('flap', it.x, it.y, { soft: true })
    it.up = !!goal
    it.out += Math.max(-dt * 3.4, Math.min(dt * 2.6, goal - it.out))
  },
  paint(it, b, w, t) {
    const { d } = b
    const [x, y] = [R(it.x), R(it.y)]
    const back = Math.min(1, it.out * 1.7)
    const front = Math.max(0, it.out * 2 - 1)
    // The upper half of the card stands up behind the picture.
    const high = R(36 * back)
    if (high > 1) {
      d(ink, x - 25, y - high - 1, 50, high + 1)
      d(deep, x - 24, y - high, 48, high)
      d('#3a6dab', x - 24, y - high, 48, 1)
      for (let v = 8; v < high; v += 8) d(blue, x - 24, y - high + v, 48, 1)
    }
    if (front > 0) scenes[it.n](b, x, y - 1, front, w, t)
    d(ink, x - 26, y - 4, 52, 4)
    d(low, x - 25, y - 3, 50, 2)
    d(cream, x - 25, y - 3, 50, 1)
    if (it.out < 0.1) d(warm, x - 3, y - 3, 6, 2)
  },
}

/** `first` which of its scenes it opens with, 0 to 2. */
export const popup = (more = {}) => ({ kind, w: 46, h: 38, ...more })
