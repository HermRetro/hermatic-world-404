import { ink } from '../../../art/brush.js'
import { little } from '../look/flags.js'
import { blue, brass, hangs, hemp, iron, pale, silk, slab, stands, table, wood } from './carpentry.js'

// The Flag Loft: here every word was cut, hemmed and pressed. Below it hangs the chimney with the socks.
const R = Math.round

/** Cloth folded flat, a small stack of it. */
function folded(b, x, y, wide, tones) {
  for (const [n, tone] of tones.entries()) {
    b.d(ink, x - 1, y - 4 * n - 5, wide + 2, 5)
    b.d(tone, x, y - 4 * n - 4, wide, 3)
    b.d('#fff3bb55', x, y - 4 * n - 4, wide - 3, 1)
  }
}

/** A roll of cloth leaning on the wall. */
function roll(b, x, foot, tall, tone, lit) {
  b.d(ink, x - 4, foot - tall - 1, 9, tall + 1)
  b.d(tone, x - 3, foot - tall, 7, tall)
  b.d(lit, x - 3, foot - tall, 2, tall)
  b.d(ink, x - 1, foot - tall, 3, 2)
}

const sewing = stands(
  85,
  36,
  74,
  50,
  (b, w, h) => {
    table(b, 36, h, 68, 23)
    const top = h - 23
    // The machine, black and gold, with a flag still under its needle.
    slab(b, 12, top - 4, 30, 4, iron)
    slab(b, 32, top - 18, 8, 14, iron)
    slab(b, 14, top - 20, 24, 6, iron)
    b.d(brass[2], 18, top - 18, 12, 1)
    b.disk(ink, 43, top - 13, 6)
    b.disk(brass[1], 43, top - 13, 5)
    b.disk(iron[1], 43, top - 13, 3)
    b.d(ink, 16, top - 14, 2, 9)
    b.d(silk[1], 24, top - 25, 4, 5)
    for (let u = 0; u < 20; u++) {
      const v = R(u < 9 ? 0 : (u - 9) * 0.9)
      b.d(ink, 13 - u + 7, top - 4 + v, 1, 13)
      b.d(u % 7 < 4 ? '#ead9b4' : '#2b5b86', 13 - u + 7, top - 3 + v, 1, 11)
    }
    folded(b, 50, top, 16, ['#2b5b86', '#ead9b4', silk[2]])
    // Pins, and the scissors on their nail.
    b.disk(silk[1], 55, top - 15, 3, 2)
    for (const u of [-2, 0, 2]) b.d(pale[2], 55 + u, top - 19, 1, 3)
  },
  { layer: -2 },
)

const loftWall = [
  // Words that are always needed, each in its hole.
  hangs(84, 29, 70, 30, (b, w, h) => {
    slab(b, 1, 1, w - 2, h - 2, wood)
    for (let row = 0; row < 2; row++)
      for (let n = 0; n < 5; n++) {
        const [x, y] = [4 + n * 13, 4 + row * 12]
        b.d('#1d1833', x, y, 11, 10)
        if (row * 5 + n === 7) continue
        folded(b, x + 1, y + 10, 9, [
          ['#2b5b86', '#ead9b4', silk[2], '#141a36'][(n + row * 2) % 4],
          '#ead9b4',
        ])
      }
  }),
  stands(
    93,
    36,
    34,
    44,
    (b, w, h) => {
      roll(b, 8, h, 38, silk[1], silk[2])
      roll(b, 17, h, 42, '#cfc6b4', '#fff3bb')
      roll(b, 26, h, 33, '#2b5b86', '#6fa9bd')
    },
    { dx: 2 },
  ),
  // What was left over. She was cut from this one, twice.
  stands(
    90,
    36,
    24,
    16,
    (b, w, h) => {
      b.disk(silk[1], 9, h - 9, 5, 4)
      b.disk('#ead9b4', 15, h - 10, 5, 4)
      b.disk('#2b5b86', 12, h - 12, 4, 3)
      slab(b, 3, h - 8, 18, 8, hemp)
      for (let u = 4; u < 20; u += 4) b.d(hemp[0], u, h - 7, 1, 6)
    },
    { dx: -8 },
  ),
  // A board and a hot iron for creases that a word must not have.
  stands(
    98,
    38,
    44,
    26,
    (b, w, h) => {
      b.line(ink, 8, h, 32, h - 17, 3)
      b.line(ink, 32, h, 8, h - 17, 3)
      b.line(wood[1], 8, h, 32, h - 17, 1)
      b.line(wood[1], 32, h, 8, h - 17, 1)
      b.d(ink, 1, h - 20, 41, 5)
      b.d(pale[1], 2, h - 19, 39, 3)
      b.d(pale[2], 2, h - 19, 39, 1)
      b.d(ink, 24, h - 26, 13, 7)
      b.d(iron[1], 25, h - 23, 11, 3)
      b.d(iron[2], 25, h - 23, 11, 1)
      b.d(wood[1], 27, h - 26, 7, 2)
    },
    {
      dx: 8,
      free: true,
    },
  ),
  // The gallery: a chest, and the two hats that hang there every winter.
  stands(85, 26, 40, 24, (b, w, h) => {
    slab(b, 5, h - 15, 30, 15, blue)
    b.d(ink, 4, h - 10, 32, 1)
    for (const u of [9, 28]) b.d(brass[1], u, h - 15, 3, 15)
    b.d(brass[2], 18, h - 12, 4, 4)
    folded(b, 11, h - 16, 16, [silk[2], '#ead9b4'])
  }),
]

// Where the light falls in: a stool, a cup, and a small flag on a stick for practice.
const seat = stands(
  102,
  41,
  30,
  30,
  (b, w, h) => {
    table(b, 11, h, 16, 12, wood)
    slab(b, 5, h - 15, 12, 3, silk)
    slab(b, 22, h - 8, 5, 8, brass)
    b.d(ink, 24, h - 29, 1, 22)
  },
  {
    live({ x, y }, b, w, t) {
      little(b, 'where', R(x) + 9, R(y) - 29, 1, w.reduced ? 0 : t * 0.5)
    },
  },
)

/** A sock on a nail, `toe` to the left like all the others in here. */
const sock = (tone, stripe) => (b, w) => {
  b.d(brass[2], w / 2 + 1, 0, 2, 2)
  b.d(ink, w / 2 - 2, 1, 8, 14)
  b.d(ink, 1, 9, w / 2 + 1, 7)
  b.d(tone, w / 2 - 1, 2, 6, 12)
  b.d(tone, 2, 10, w / 2 + 1, 5)
  for (const v of [2, 5]) b.d(stripe, w / 2 - 1, v, 6, 1)
  b.d(stripe, 2, 10, 2, 5)
}
/** @type {[number, number, string, string][]} */
const socks = [
  [97, 39, silk[1], '#ead9b4'],
  [94, 42, '#2f7f97', '#ffcc87'],
  [97, 45, '#ead9b4', '#7a3344'],
  [94, 48, '#8a5a4c', '#6fa9bd'],
  [97, 51, '#2b5b86', '#ead9b4'],
]

export const loft = [
  sewing,
  loftWall,
  seat,
  socks.map(([col, row, tone, stripe]) => hangs(col, row, 18, 18, sock(tone, stripe))),
]
