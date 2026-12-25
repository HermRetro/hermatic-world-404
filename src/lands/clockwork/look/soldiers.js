import { still } from '../../kit/paint/decor.js'

// Eight tin soldiers out of one mould, half as tall as she: from the side, from behind, and as they lie in the box.
const ink = '#17101c'
const [red, blue, skin, cream, gold, black] = [
  '#9f514b',
  '#35507c',
  '#f3d3a8',
  '#fff3bb',
  '#ffcc87',
  '#2a2230',
]

// Seen from the side, walking right; `leg` is which one is before the other.
const walks = (leg, left) =>
  still(18, 24, ({ ctx, d }, w) => {
    if (left) {
      ctx.translate(w, 0)
      ctx.scale(-1, 1)
    }
    const [a, b] = leg === 1 ? [-3, 2] : leg === 2 ? [2, -3] : [-1, 0]
    d(ink, 8 + a, 17, 5, 7)
    d(ink, 8 + b, 17, 5, 7)
    d(blue, 9 + a, 17, 3, 5)
    d(blue, 9 + b, 17, 3, 5)
    d(ink, 5, 9, 9, 9)
    d(red, 6, 10, 7, 7)
    d(gold, 6, 14, 7, 1)
    d(cream, 9, 10, 1, 4)
    d(ink, 7, 11, 3, 5)
    d('#c57351', 8, 11, 1, 4)
    d(ink, 5, 5, 9, 6)
    d(skin, 6, 6, 7, 4)
    d(ink, 11, 7, 1, 2)
    // A flat shako with a spike, on which a wheel sits.
    d(ink, 4, 0, 11, 6)
    d(black, 5, 1, 9, 4)
    d(gold, 5, 4, 10, 1)
    d(cream, 9, 1, 2, 2)
  })
const sides = [1, -1].map((way) => [0, 1, 2].map((leg) => walks(leg, way < 0)))
/** `leg` 0 stands, 1 and 2 walk. */
export const soldier = (ctx, x, y, way, leg) => sides[way < 0 ? 1 : 0][leg](ctx, x, y)

const digits = {
  1: ['.#.', '##.', '.#.', '.#.', '###'],
  2: ['##.', '..#', '.#.', '#..', '###'],
  3: ['##.', '..#', '.#.', '..#', '##.'],
  4: ['#.#', '#.#', '###', '..#', '..#'],
  5: ['###', '#..', '##.', '..#', '##.'],
  6: ['.##', '#..', '###', '#.#', '###'],
  7: ['###', '..#', '.#.', '.#.', '.#.'],
}
/** From behind, with his number; one of them has lost his, and somebody gave him another the wrong way round. */
export const behind = (digit, turned) =>
  still(12, 24, ({ d }) => {
    d(ink, 1, 17, 10, 7)
    d(blue, 2, 17, 3, 6)
    d(blue, 7, 17, 3, 6)
    d(ink, 0, 8, 12, 10)
    d(red, 1, 9, 10, 8)
    d(ink, 2, 4, 8, 5)
    d(skin, 3, 6, 6, 2)
    d(ink, 1, 0, 10, 6)
    d(black, 2, 1, 8, 4)
    d(gold, 2, 4, 8, 1)
    digits[digit].forEach((row, v) =>
      [...row].forEach((one, u) => {
        if (one === '#') d(cream, turned ? 7 - u : 5 + u - 1, turned ? 15 - v : 11 + v)
      }),
    )
  })

/** A flat box with eight places, 128 px long. `out` of them are empty, counted from the left; `awake` opens eyes. */
const box = still(140, 30, ({ d }) => {
  d(ink, 0, 12, 140, 18)
  d('#2f6d63', 1, 13, 138, 16)
  d('#4fa088', 1, 13, 138, 1)
  d('#1f4a4a', 1, 26, 138, 3)
  for (let n = 0; n < 8; n++) {
    d(ink, 6 + n * 16, 15, 16, 11)
    d('#17242a', 7 + n * 16, 16, 14, 9)
  }
  // The lid leans behind it.
  d(ink, 4, 0, 132, 12)
  d('#c57351', 5, 1, 130, 11)
  d('#ed965b', 5, 1, 130, 1)
  for (let n = 0; n < 8; n++) {
    d(cream, 12 + n * 16, 4, 5, 6)
    d(red, 13 + n * 16, 7, 3, 3)
  }
})
export const soldierBox = (b, x, y, out, awake) => {
  box(b.ctx, x, y)
  for (let n = 0; n < 8; n++) {
    if (n < out) continue
    const u = x - 63 + n * 16
    b.d(black, u + 1, y - 14, 4, 7)
    b.d(gold, u + 4, y - 14, 1, 7)
    b.d(skin, u + 5, y - 13, 4, 5)
    b.d(red, u + 9, y - 14, 4, 7)
    if (awake) b.d(ink, u + 6, y - 12, 1, 3)
    else for (const v of [-12, -10]) b.d('#a8744a', u + 7, y + v, 1, 1)
  }
}
/** Which places its men lie in, as pixels from the middle of the box. */
export const places = Array.from({ length: 8 }, (_, n) => -56 + n * 16)
