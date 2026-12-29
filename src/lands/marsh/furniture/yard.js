import { ink } from '../../../art/brush.js'
import { decor, still } from '../../kit/paint/decor.js'
import { toy } from '../../kit/parts/toy.js'
import { at } from '../../kit/place.js'
import { prompts } from '../../words.js'
import { boards, faded, iron, lying, reed, standing } from './wood.js'

// Osa's yard. She stands her hulls on end under the mill, the smallest first, and the last one looks out over
// the roof. Whoever knocks at one hears how long it is.
const R = Math.round
const S = Math.sin

/** How long each is and how wide, and what the bundles are bound with. */
const hulls = [
  [7, 5],
  [12, 7],
  [18, 8],
  [25, 9],
  [36, 11],
  [48, 13],
  [70, 15],
  [104, 17],
  [214, 19],
].map(([tall, wide], n) => ({ tall, wide, cord: [faded[3], reed[5], faded[2]][n % 3] }))

const drawing = ({ tall, wide, cord }) =>
  still(wide + 6, tall + 4, (b, w, h) => {
    const x = w / 2
    for (let v = 0; v < tall; v++) {
      // Pointed at the bow, a little less so at the stern it stands on.
      const u = v / tall
      const half = Math.max(1, R((wide / 2) * S(Math.PI * (0.06 + 0.88 * u) ** 0.86)))
      const y = h - tall + v
      const bend = R(S(u * 2.6) * wide * 0.12)
      b.d(ink, x - half - 1 + bend, y, 2 * half + 2, 1)
      for (let i = -half; i < half; i++) {
        const tone = i < -half * 0.4 ? 4 : i < half * 0.3 ? 3 : 2
        b.d(reed[(i * 5 + (v >> 3)) % 4 === 0 ? tone - 1 : tone], x + i + bend, y, 1, 1)
      }
      // The place to sit, seen from the front.
      const seat = Math.abs(u - 0.5) / 0.19
      if (seat < 1 && wide > 6) {
        const hole = Math.max(1, R(half * 0.62 * Math.sqrt(1 - seat * seat)))
        b.d(reed[1], x - hole - 1 + bend, y, 2 * hole + 2, 1)
        b.d(ink, x - hole + bend, y, 2 * hole, 1)
      } else if (tall > 14 && v % Math.max(7, R(tall / 11)) === 3) {
        b.d(ink, x - half + bend, y + 1, 2 * half, 1)
        b.d(cord, x - half + bend, y, 2 * half, 1)
      }
    }
  })

const hull = (n, dx = 0) => {
  const one = hulls[n]
  const show = drawing(one)
  return toy({
    id: 'hull-' + (n + 1),
    w: one.wide,
    h: Math.min(one.tall, 60),
    dx,
    layer: -1,
    reach: 6,
    word: prompts.tap,
    lasts: 0.9,
    // The long ones answer low.
    does: (it, w) => void w.call('creak', it.x, it.y - 10, it, 160, { note: n }),
    paint(b, x, y, u) {
      const push = u ? R(S(u * 14) * 2 * (1 - u)) : 0
      show(b.ctx, x + push, y + 1)
    },
  })
}

// The three that are too small to stand sit on a shelf between two posts of the mill.
const sill = decor({
  w: 48,
  h: 28,
  layer: -2,
  paint(b, w, h) {
    for (const x of [4, w - 9]) standing(b, x, h - 22, 22, 5)
    lying(b, 1, h - 25, w - 4, 4)
    // Under it a coil of cord, a scraper, and the knife.
    for (let n = 0; n < 5; n++)
      b.d(n % 2 ? reed[3] : reed[4], 14 - (n % 3), h - 3 - n * 2, 13 + (n % 3) * 2, 2)
    b.line(iron[3], 32, h - 2, 36, h - 13, 2)
    b.d(faded[2], 35, h - 17, 3, 5)
  },
})
const small = (n, dx) => ({ ...hull(n), dx, dy: -25, free: true })

// A trough in which she tries whether a thing floats. In it swims a bucket, and in the bucket stands a mug.
const trough = toy({
  id: 'trough',
  w: 36,
  h: 24,
  reach: 7,
  layer: -1,
  word: prompts.poke,
  lasts: 2.4,
  does: (it, w) => void w.noise('plip', it.x, it.y - 18),
  paint: (() => {
    const box = still(56, 24, (b, w, h) => {
      for (const x of [8, w - 13]) standing(b, x, h - 9, 9, 5)
      b.d(ink, 1, h - 21, w - 2, 14)
      b.d('#1d3d4a', 3, h - 20, w - 6, 4)
      for (let n = 0; n < 2; n++) lying(b, 2 + n, h - 16 + n * 5, w - 4 - n * 2, 4)
      for (const x of [5, w - 8]) b.d(iron[3], x, h - 17, 2, 10)
    })
    return (b, x, y, u, it, t) => {
      const kick = u ? S(u * 19) * 9 * (1 - u) : 0
      const at = x - 6 + R(3 * S(t * 0.5) + kick)
      const down = u ? R(2 * (1 - u) * Math.abs(S(u * 16))) : 0
      b.d(ink, at - 8, y - 29 + down, 17, 13)
      b.d(boards.body, at - 7, y - 28 + down, 15, 11)
      b.d(boards.light, at - 7, y - 28 + down, 15, 1)
      b.d(iron[3], at - 7, y - 24 + down, 15, 1)
      b.d(ink, at - 2, y - 35 + down, 7, 7)
      b.d(faded[3], at - 1, y - 34 + down, 5, 6)
      b.d(faded[4], at - 1, y - 34 + down, 5, 1)
      box(b.ctx, x, y)
      b.d('#a9cfc4', x - 24, y - 20, 13 + down * 3, 1)
      b.d('#a9cfc4', x + 9 - down * 2, y - 20, 11, 1)
    }
  })(),
})

// Three stones that have been anchors, and a hat somebody has left on the middle one.
const ballast = decor({
  w: 46,
  h: 24,
  paint(b, w, h) {
    for (const [x, half, high] of [
      [9, 8, 9],
      [23, 9, 12],
      [38, 7, 8],
    ]) {
      b.rock(x, h - 1, half, high, [ink, '#2a3743', '#3d4f50', '#5d6f5f'])
      b.d(faded[3], x - half + 2, h - high * 0.6, 2 * half - 3, 1)
      b.d(faded[3], x + 1, h - high - 2, 2, 3)
    }
    b.d(ink, 14, h - 15, 20, 4)
    b.d(reed[4], 15, h - 14, 18, 2)
    b.d(ink, 18, h - 20, 11, 6)
    b.d(reed[4], 19, h - 19, 9, 5)
    b.d(reed[5], 19, h - 19, 5, 1)
    b.d(faded[2], 19, h - 15, 9, 1)
  },
})

export const yard = [
  at(265, 27, { ...trough, dx:-9 }),
  at(271, 27, { kind: sill, w: 46, h: 26 }),
  at(271, 27, small(0, -15), small(1, -3), small(2, 11)),
  at(273, 27, hull(3, -1)),
  at(274, 27, hull(4, 2)),
  at(275, 27, hull(5, 4)),
  at(277, 27, hull(6, -5)),
  at(278, 27, hull(7, 0)),
  at(279, 27, hull(8, 6)),
  at(252, 27, { kind: ballast, w: 44, h: 20 }),
]
