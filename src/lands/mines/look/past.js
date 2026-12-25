import { tones } from '../../kit/paint/oldpage.js'
import { decor, still } from '../../kit/paint/decor.js'

// What stands about on the old page, in its four tones.
const [dark, dim, pale, light] = tones
const R = Math.round

const piece = (w, h, paint, more = {}) => {
  const kind = decor({ w, h, paint, ...more })
  return (options) => ({ kind, w, h, ...options })
}

/** Rolls of felt, and a strip of it that already hangs. */
export const felt = piece(44, 44, ({ d, disk }) => {
  for (const [x, y, r] of [
    [9, 36, 7],
    [24, 36, 7],
    [16, 25, 7],
  ]) {
    disk(dark, x, y, r)
    disk(dim, x, y, r - 1)
    disk(dark, x, y, r - 4)
    disk(pale, x, y, 1)
  }
  d(dark, 34, 0, 10, 44)
  d(dim, 35, 0, 8, 43)
  for (let y = 3; y < 42; y += 8) d(light, 38, y, 2, 2)
})

/** A counter with a pot on it, large enough for a whole shift. */
export const counter = piece(
  54,
  46,
  ({ d, disk }) => {
    d(dark, 0, 20, 54, 26)
    d(dim, 1, 25, 52, 20)
    for (let x = 6; x < 52; x += 9) d(dark, x, 25, 1, 20)
    d(pale, 0, 21, 54, 3)
    d(dark, 8, 5, 26, 16)
    d(dim, 9, 6, 24, 14)
    d(pale, 9, 6, 6, 14)
    d(dark, 6, 3, 30, 3)
    d(light, 7, 4, 28, 1)
    d(dark, 34, 9, 4, 3)
    for (let n = 0; n < 3; n++) {
      disk(dark, 44, 19 - n * 3, 5, 2)
      disk(light, 44, 18 - n * 3, 4, 1)
    }
  },
  {
    live(it, b, w, t) {
      for (let n = 0; n < 4; n++) {
        const u = w.reduced ? 0.4 : (t * 0.4 + n / 4) % 1
        b.d(light, it.x - 8 + R(3 * Math.sin(u * 6 + n)), it.y - 44 - u * 16, 2, 2)
      }
    },
  },
)

/** A bucket of water, and what looks over its rim: white, blind, and two fingers long. */
export const bucket = piece(
  18,
  16,
  ({ d }) => {
    for (let n = 0; n < 13; n++) {
      const half = 8 - (n >> 2)
      d(dark, 9 - half - 1, 3 + n, 2 * half + 2)
      d(n % 5 === 2 ? dark : dim, 9 - half, 3 + n, 2 * half)
      d(pale, 9 - half, 3 + n, 2)
    }
    d(dark, 0, 2, 18, 2)
  },
  {
    live(it, b, w, t) {
      const h = w.hero
      const up = Math.abs(h.x - it.x) < 90 && !w.reduced ? R(1.5 + 1.5 * Math.sin(t * 2)) : 1
      const way = Math.sign(h.x - it.x) || 1
      const [x, y] = [R(it.x), R(it.y) - 13]
      b.d(dark, x - 4, y - 4 - up, 8, 5 + up)
      b.d(light, x - 3, y - 3 - up, 6, 4 + up)
      for (const u of [-1, 1]) b.d(pale, x - way * 4, y - 3 - up + u * 2, 3, 1)
      b.d(dark, x + way * 2, y - 1 - up, 1, 1)
    },
  },
)

// A pony of the mine: short legs, a heavy head, and a fringe it looks out from under.
const pit = (b, turned) => {
  const u = (x, w = 1) => (turned ? 46 - x - w : x)
  const box = (tone, x, y, w, h) => b.d(tone, u(x, w), y, w, h)
  for (const x of [6, 12, 25, 31]) {
    box(dark, x - 1, 24, 6, 14)
    box(dim, x, 24, 4, 11)
    box(pale, x, 34, 4, 2)
  }
  box(dark, 3, 11, 34, 17)
  box(dim, 4, 12, 32, 14)
  box(pale, 5, 12, 28, 3)
  box(dark, 0, 12, 4, 17)
  box(dim, 1, 13, 2, 14)
  // Its harness has one bell.
  box(dark, 27, 11, 2, 17)
  box(light, 27, 26, 3, 3)
}
const ponies = {
  layer: 0,
  reach: 14,
  prompt: () => 'Pat',
  use(it, w) {
    it.patted = w.time
    w.play(it, 3, { name: 'jingle', sound: 'bell', pitch: 2, range: 90 })
    return 'operate'
  },
  paint(it, b, w, t) {
    it.show(b.ctx, it.x, it.y)
    const way = it.facing
    const nod = w.time - (it.patted ?? -9) < 1.5 && !w.reduced ? R(2 * Math.sin(t * 9)) : 0
    const eats = !w.reduced && t % 11 > 6 ? 7 : 0
    const [x, y] = [R(it.x) + way * 14, R(it.y) - 31 + nod + eats]
    const box = (tone, u, v, w1, h1) => b.d(tone, way > 0 ? x + u : x - u - w1, y + v, w1, h1)
    box(dark, -2, 0, 11, 14)
    box(dim, -1, 1, 9, 12)
    box(dark, 4, -2, 15, 11)
    box(dim, 5, -1, 13, 9)
    box(pale, 13, 2, 5, 6)
    box(dark, 16, 3, 1, 1)
    box(dark, 4, -6, 3, 5)
    box(dark, 9, -5, 3, 4)
    // The fringe
    box(light, 6, -3, 6, 4)
    box(light, 8, 1, 2, 2)
  },
}
const drawings = [false, true].map((turned) => still(46, 38, (b) => pit(b, turned)))
/** `facing` 1 or -1. It nods when it is patted, and its bell rings. */
export const ponyAt = ({ facing = 1, ...options }) => ({
  kind: ponies,
  w: 46,
  h: 38,
  facing,
  show: drawings[facing < 0 ? 1 : 0],
  ...options,
})

/** Five coats on five nails, and all of them dry. */
export const coats = piece(56, 40, ({ d }) => {
  d(dark, 0, 0, 56, 4)
  d(pale, 1, 1, 54, 2)
  for (let n = 0; n < 5; n++) {
    const x = 7 + n * 10.5
    for (let v = 0; v < 32 - (n % 2) * 4; v++) {
      const half = v < 3 ? 2 : 4 + (v >> 4)
      d(dark, R(x) - half - 1, 5 + v, 2 * half + 2)
      d(n % 2 ? pale : dim, R(x) - half, 5 + v, 2 * half)
      if (v % 7 === 4) d(light, R(x), 5 + v, 1)
    }
  }
})
