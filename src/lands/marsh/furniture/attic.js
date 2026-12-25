import { ink } from '../../../art/brush.js'
import { emit } from '../../../lighting/lights.js'
import { decor, still } from '../../kit/paint/decor.js'
import { lamp } from '../../kit/parts/lamps/lamp.js'
import { toy } from '../../kit/parts/toy.js'
import { at } from '../../kit/place.js'
import { prompts } from '../../words.js'
import { boards, faded, iron, lying, standing } from './wood.js'

// A room that has been waiting, though not for long: the bed is turned down, the kettle is warm.
const R = Math.round
const S = Math.sin
const here = { page: 'house' }

const bed = decor({
  w: 60,
  h: 34,
  paint(b, w, h) {
    standing(b, 3, h - 32, 32, 4)
    standing(b, w - 8, h - 20, 20, 4)
    lying(b, 4, h - 29, 9, 2)
    lying(b, 5, h - 11, w - 12, 4)
    b.d(ink, 6, h - 17, w - 15, 6)
    b.d('#c9b9a0', 7, h - 16, w - 17, 4)
    // The blanket is made of pieces, and its corner is folded back.
    for (let u = 22; u < w - 9; u += 8)
      for (let v = 0; v < 2; v++) {
        b.d([faded[1], faded[2], '#3a6a70', '#6f8a5e'][(u / 8 + v * 3) & 3], u, h - 18 + v * 4, 8, 4)
        b.d(ink, u, h - 18 + v * 4, 1, 1)
      }
    b.d(ink, 21, h - 19, w - 29, 1)
    b.d('#e8dcbc', 18, h - 18, 6, 7)
    b.d(ink, 7, h - 22, 13, 6)
    b.d('#e8dcbc', 8, h - 21, 11, 5)
    b.d('#fff3d6', 8, h - 21, 11, 1)
  },
})

const table = decor({
  w: 34,
  h: 18,
  layer: -2,
  paint(b, w, h) {
    // Twelve pixels up to its top, and something lies on it that is not mine to paint.
    for (const x of [4, w - 8]) standing(b, x, h - 9, 9, 3)
    lying(b, 1, h - 12, w - 3, 3)
    b.d(ink, 6, h - 17, 7, 6)
    b.d(faded[2], 7, h - 16, 5, 4)
    b.d(faded[4], 7, h - 16, 5, 1)
    b.d(ink, 13, h - 15, 2, 3)
  },
})

const chair = decor({
  w: 24,
  h: 32,
  paint(b, w, h) {
    // Turned to the window.
    for (const x of [5, 16]) standing(b, x, h - 13, 13, 3)
    standing(b, 16, h - 31, 19, 3)
    for (const v of [30, 25, 20]) lying(b, 7, h - v, 10, 2)
    lying(b, 3, h - 15, 17, 3)
    b.d(faded[2], 4, h - 17, 14, 2)
    b.d(faded[4], 4, h - 17, 14, 1)
  },
})

// ---- the stove, and the kettle on it

const range = still(44, 66, (b, w, h) => {
  const x = w / 2
  for (const u of [-14, 11]) b.d(ink, x + u, h - 5, 4, 5)
  b.d(ink, x - 17, h - 26, 34, 22)
  b.d(iron[1], x - 16, h - 25, 32, 20)
  b.d(iron[2], x - 16, h - 25, 12, 20)
  b.d(ink, x - 19, h - 29, 38, 4)
  b.d(iron[3], x - 18, h - 28, 36, 1)
  b.d(iron[2], x - 18, h - 27, 36, 1)
  b.d(ink, x - 11, h - 21, 17, 12)
  // Its pipe goes out through the wall with one bend.
  b.d(ink, x + 8, h - 64, 7, 36)
  b.d(iron[1], x + 9, h - 63, 5, 35)
  b.d(iron[3], x + 9, h - 63, 1, 35)
  b.d(ink, x + 8, h - 64, 14, 7)
  b.d(iron[1], x + 9, h - 63, 13, 5)
  b.d(iron[3], x + 9, h - 63, 13, 1)
  b.d(faded[3], x + 8, h - 46, 7, 2)
})
const kettle = still(24, 20, (b, w, h) => {
  const x = w / 2
  for (let v = 0; v < 11; v++) {
    const half = R(8 * Math.sqrt(1 - ((v - 7) / 10) ** 2))
    b.d(ink, x - half - 1, h - 12 + v, 2 * half + 2, 1)
    b.d('#3a6a70', x - half, h - 12 + v, 2 * half, 1)
    b.d('#66a6a2', x - half, h - 12 + v, half, 1)
  }
  b.d('#a9cfc4', x - 5, h - 10, 3, 2)
  b.d(ink, x - 1, h - 15, 3, 3)
  b.line(ink, x + 6, h - 6, x + 11, h - 12, 2)
  b.line('#978677', x - 6, h - 12, x, h - 19)
  b.line('#978677', x, h - 19, x + 6, h - 12)
})
const stove = toy({
  ...here,
  id: 'attic-stove',
  w: 34,
  h: 40,
  word: prompts.touch,
  lasts: 2.4,
  // Warm. Somebody has only just gone.
  does: (it, w) => void w.noise('kettle', it.x - 4, it.y - 36),
  paint(b, x, y, u, it, t) {
    range(b.ctx, x, y)
    const flick = R(1.2 * S(t * 7) + S(t * 11))
    b.d('#c5653f', x - 10, y - 20, 15, 10)
    b.d('#ff994c', x - 8, y - 17 + flick, 11, 7 - flick)
    b.d('#ffdf85', x - 5, y - 14 + flick, 5, 4 - flick)
    for (const v of [18, 14]) b.d(ink, x - 10, y - v, 15, 1)
    kettle(b.ctx, x - 5 + (u ? R(S(u * 60)) : 0), y - 28)
    for (let n = 0; n < (u ? 7 : 3); n++) {
      const rise = (t * (u ? 0.9 : 0.28) + n / 3) % 1
      const [px, py] = [x + 8 + rise * 5 + 3 * S(rise * 7 + n), y - 41 - rise * 22]
      b.d(rise < 0.5 ? '#b3bfa9' : '#82948c', px, py, 3 - R(rise), 2)
    }
    emit(b.ctx, x - 3, y - 15, 74 + 3 * flick, undefined, 1)
  },
})

// ---- the window

// Round, with a bar each way. Behind it lies the pond in its fog, and on the boards over it, small, black and
// white, somebody walks west who looks up at nothing.
const half = 24
const pane = still(2 * half + 8, 2 * half + 8, (b, w) => {
  const m = w / 2
  for (let v = -half - 3; v <= half + 3; v++)
    for (const [n, tone] of [ink, boards.body].entries()) {
      const r = half + 3 - n
      const reach = Math.sqrt(Math.max(0, r * r - v * v))
      const hole = Math.sqrt(Math.max(0, (half - 1) ** 2 - v * v))
      if (reach < 1) continue
      for (const side of [-1, 1])
        b.d(
          side < 0 && tone !== ink ? boards.light : tone,
          side < 0 ? m - reach : m + hole,
          m + v,
          reach - hole,
          1,
        )
    }
  b.d(ink, m - 2, m - half, 4, 2 * half)
  b.d(boards.body, m - 1, m - half, 2, 2 * half)
  b.d(ink, m - half, m - 2, 2 * half, 4)
  b.d(boards.body, m - half, m - 1, 2 * half, 2)
})
const outside = still(2 * half, 2 * half, (b, w, h) => {
  const m = w / 2
  const tones = ['#33454f', '#3d5058', '#4b6168', '#566a6d']
  for (let v = 0; v < h; v++) {
    const reach = Math.sqrt(Math.max(0, m * m - (v - m) ** 2))
    if (reach < 1) continue
    b.d(v < 30 ? tones[Math.min(3, v >> 3)] : v < 33 ? '#6d6262' : '#13263a', m - reach, v, 2 * reach, 1)
    if (v === 30) b.d('#c9b48c', m - reach, v, 2 * reach, 1)
    if (v > 33 && v % 3 === 0) b.d('#1d3d4a', m - reach * 0.7, v, reach * (0.5 + 0.4 * S(v)), 1)
  }
  for (const u of [9, 25, 39]) b.d('#4a4450', u, 33, 2, 9)
  for (const u of [5, 8, 33, 37, 42]) b.d('#27443f', u, 21 + (u % 4), 1, 9)
})
const walkFor = 26
const small = (b, x, y, step, down) => {
  b.d('#ffffff', x - 2, y - 9, 5, 5)
  b.d('#000000', x - 1, y - 9, 4, 3)
  b.d('#ffffff', x - 2, y - 7 + (down ? 1 : 0), 2, 2)
  b.d('#000000', x - 1, y - 5, 3, 3)
  b.d('#ffffff', x - 1 - step, y - 2, 1, 2)
  b.d('#ffffff', x + 1 + step, y - 2, 1, 2)
}
const porthole = toy({
  ...here,
  id: 'round-window',
  w: 40,
  h: 48,
  free: true,
  layer: -3,
  reach: 6,
  word: prompts.knock,
  lasts: 3,
  busy: 1,
  does: (it, w) => void w.call('glass-tap', it.x, it.y - half, it, 120),
  lives(it, w, dt) {
    // She on the boards goes on for as long as nobody knocks.
    it.walked = ((it.walked ?? 6) + (w.time - it.at < it.lasts ? 0 : dt)) % (walkFor + 24)
    it.near = Math.hypot(w.hero.x - it.x, w.hero.y - it.y) < 260
  },
  paint(b, x, y, u, it, t) {
    const m = y - half - 4
    outside(b.ctx, x, m + half)
    const way = (it.walked ?? 0) / walkFor
    if (way < 1) {
      const at = x + 20 - R(way * 40)
      const clear = Math.abs(at - x) < 20
      if (clear) small(b, at, m + 6, u ? 0 : Math.floor(t * 4) % 2, u > 0.25)
      // Rings where she looks down.
      if (clear && u > 0.4) b.d('#a9cfc4', at - R(u * 7), m + 11, R(u * 14), 1)
    }
    pane(b.ctx, x, m + half + 4)
    emit(b.ctx, x, m, 46, '#b3bfa9', 0.7)
  },
})

const shelf = decor({
  w: 44,
  h: 22,
  layer: -3,
  paint(b, w, h) {
    lying(b, 2, h - 8, w - 5, 3)
    for (const x of [7, w - 12]) b.line(boards.dark, x, h - 1, x + 3, h - 6, 2)
    for (const [n, tone] of [faded[2], '#3a6a70', '#6f8a5e', faded[1]].entries()) {
      const [x, high] = [[6, 11, 15, 19][n], [9, 11, 8, 10][n]]
      b.d(ink, x - 1, h - 9 - high, 5, high)
      b.d(tone, x, h - 8 - high, 3, high - 1)
    }
    // A little house of cards, three storeys, standing for no reason at all.
    for (const [x, y] of [
      [28, 0],
      [33, 0],
      [30, 5],
    ]) {
      b.line('#e8dcbc', x, h - 9 - y, x + 2, h - 13 - y)
      b.line('#c9b9a0', x + 2, h - 13 - y, x + 4, h - 9 - y)
    }
  },
})

export const attic = [
  at(96, 16, { kind: bed, w: 58, h: 30, ...here, dx: 6 }),
  at(98, 16, { ...porthole, dx: 16, dy: -18 }),
  at(98, 16, { kind: table, w: 32, h: 16, ...here, dx: 14, layer: -1 }),
  at(101, 16, { kind: chair, w: 20, h: 30, ...here, dx: 2 }),
  at(105, 16, { ...stove, dx: -6 }),
  at(104, 10, { kind: shelf, w: 40, h: 20, ...here, dy: -8, free: true }),
  // One bulb in the gable, and one over the stair of the hall below.
  at(100, 11, lamp({ ...here, id: 'attic-lamp', look: 'paper', cord: 6 })),
  at(98, 18, lamp({ ...here, id: 'hall-lamp', look: 'bulb', cord: 8, radius: 96 })),
  at(107, 18, lamp({ ...here, id: 'hall-lamp-2', look: 'paper', cord: 4, radius: 70 })),
]
