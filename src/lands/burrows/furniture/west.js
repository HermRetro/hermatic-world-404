import { ink } from '../../../art/brush.js'
import { at } from '../../kit/place.js'
import { jam } from '../parts/jam.js'
import { onion } from '../parts/oddlamps.js'
import { taper } from '../parts/taper.js'
import { cloth, nail, old, paper, piece, round, sack, slab, tin } from '../look/strokes.js'

// What the moles keep: seeds in sacks, a hill they cannot place, and rooms full of what has not been explained yet.
const R = Math.round

// ---- the seed store

/** Three sacks leaning on each other, the first one open. */
const sacks = piece(58, 34, (b, w, h) => {
  const one = (x, y, r, tall, tones) => {
    round(b, x, y, tall, (v) => (v < 5 ? 4 + Math.abs(v - 2) : r - 2 + 3 * Math.sin((v / tall) * 3)), tones)
    b.d('#c57351', x - 5, y - tall + 4, 10, 1)
  }
  one(31, h - 10, 10, 23, ['#6d5058', '#8d6a5a', '#b98d6c'])
  one(16, h, 12, 21, sack)
  round(b, 43, h, 16, (v) => 10 + 2 * Math.sin((v / 16) * 3), sack)
  b.disk(ink, 43, h - 16, 9, 3)
  for (let n = 0; n < 14; n++) b.d(['#ffcc87', '#c57351', '#e3b98f'][n % 3], 36 + ((n * 5) % 14), h - 18 + (n % 3), 2, 1)
  for (const [u, v] of [[52, 1], [55, 2], [50, 2]]) b.d('#ffcc87', u, h - v, 2, 1)
}) // prettier-ignore

/** Bundles hung up to dry with their heads down, each of them something else. */
const bundles = piece(150, 34, (b) => {
  const { d, line, disk } = b
  for (let u = 0; u < 150; u++) d('#d48a59', u, 3 + R(4 * Math.sin((u / 149) * Math.PI)), 1, 1)
  for (const u of [1, 148]) nail(b, u, 3)
  const kinds = [['#7d8a63', '#d07a80', 20], ['#8d6a5a', '#ffcc87', 16], ['#3f6a5a', '#9a86b4', 22], ['#7d8a63', '#dfeee0', 14], ['#8d6a5a', '#e8804a', 19]]
  for (const [n, [stem, head, long]] of /** @type {any} */ (kinds.entries())) {
    const x = 16 + n * 29
    const y = 4 + R(4 * Math.sin((x / 149) * Math.PI))
    for (const u of [-5, -3, 0, 2, 5]) {
      line(ink, x - 1, y, x + u - 1, y + long - Math.abs(u), 3)
      line(stem, x, y, x + u, y + long - Math.abs(u), 1)
      disk(ink, x + u, y + long - Math.abs(u), 2, 3)
      d(head, x + u - 1, y + long - Math.abs(u) - 2, 3, 4)
    }
    d('#ffcc87', x - 2, y + 4, 5, 1)
  }
}, { layer: -3 }) // prettier-ignore

/** One jar for each year, and in every jar less than in the one before. */
const years = piece(66, 26, (b, w, h) => {
  slab(b, 0, h - 6, w, 4)
  for (const x of [8, w - 11]) b.line(ink, x, h - 2, x + 3, h, 2)
  for (let n = 0; n < 6; n++) {
    const x = 3 + n * 10
    b.d(ink, x, h - 22, 9, 16)
    b.d('#4f6a86', x + 1, h - 21, 7, 14)
    const full = 12 - n * 2
    b.d(
      ['#c57351', '#b3ab70', '#a04a68', '#e3b98f', '#7d8a63', '#ffcc87'][n],
      x + 1,
      h - 7 - full,
      7,
      full,
    )
    b.d('#dfeee0', x + 1, h - 21, 1, 14)
    b.d('#ffcc87', x, h - 23, 9, 2)
  }
})

/** A sieve as large as a cartwheel, for sorting what is small from what is smaller. */
const sieve = piece(34, 36, (b, w, h) => {
  b.disk(ink, 17, h - 16, 16, 16)
  b.disk('#c57351', 17, h - 16, 15, 15)
  b.disk(ink, 17, h - 16, 12, 12)
  b.disk('#54404a', 17, h - 16, 11, 11)
  for (let u = -9; u < 11; u += 3) {
    const long = R(Math.sqrt(121 - u * u))
    b.d('#8a7f9e', 17 + u, h - 16 - long, 1, 2 * long)
    b.d('#8a7f9e', 17 - long, h - 16 + u, 2 * long, 1)
  }
  b.d('#ffcc87', 9, h - 30, 9, 1)
}, { layer: -3 }) // prettier-ignore

// ---- the museum

/** Oil on wood: a hill at evening. Whoever steps back sees that it has a nose. */
const hill = piece(62, 34, ({ d }, w, h) => {
  d(ink, 0, 0, w, h)
  d('#c57351', 1, 1, w - 2, h - 2)
  d('#ffcc87', 1, 1, w - 2, 1)
  d(ink, 4, 4, w - 8, h - 8)
  for (const [v, tone] of /** @type {any[]} */ ([[5, '#4f6a86'], [11, '#9a86b4'], [16, '#d07a80'], [20, '#ed965b']])) d(tone, 5, v, w - 10, h - 5 - v)
  for (let u = 0; u < w - 10; u++) {
    // Chin, mouth, nose and brow, lying on their backs.
    const s = u / (w - 11)
    const y = 4 * Math.sin(s * Math.PI) + 7 * Math.max(0, 1 - Math.abs(s - 0.42) / 0.09) + 3 * Math.max(0, 1 - Math.abs(s - 0.2) / 0.12) + 2 * Math.max(0, 1 - Math.abs(s - 0.68) / 0.16)
    d('#432a45', 5 + u, h - 9 - y, 1, 4 + y)
    d('#7a3f49', 5 + u, h - 9 - y, 1, 1)
  }
  d('#fff3bb', 47, 8, 3, 3)
}, { layer: -3 }) // prettier-ignore

/** Small frames, not one of them straight, and one with nothing in it any more. */
const frames = piece(88, 26, (b) => {
  const { d } = b
  const picture = (x, y, w, h, tone, mark, lean) => {
    for (let u = 0; u < w; u++) {
      const v = y + R(u * lean)
      d(ink, x + u, v, 1, h)
      d('#c57351', x + u, v + 1, 1, h - 2)
      if (u > 2 && u < w - 3) d(tone, x + u, v + 3, 1, h - 6)
      if (u > 5 && u < w - 6) d(mark, x + u, v + 5 + ((u * 3) % 5), 1, h - 11)
      d('#ffcc87', x + u, v + 1, 1, 1)
    }
  }
  picture(1, 4, 18, 18, '#4f6a86', '#dfeee0', 0.06)
  picture(26, 1, 14, 22, '#54303f', '#d07a80', -0.05)
  picture(48, 5, 20, 14, '#33203f', '#33203f', 0.1)
  picture(74, 2, 13, 17, '#3f6a5a', '#b3ab70', -0.08)
}, { layer: -3 }) // prettier-ignore

/** A seat for looking at one thing for a long time. */
const settee = piece(44, 20, (b, w, h) => {
  slab(b, 2, h - 12, 40, 7, cloth)
  for (let u = 6; u < 40; u += 7) b.d('#ffcc87', u, h - 10, 1, 1)
  for (const x of [4, 35]) slab(b, x, h - 6, 4, 6, old)
})

// ---- the back rooms

/** Something under a sheet. One does not lift it, one sees well enough that it has not been explained yet. */
const sheeted = (sort) =>
  piece(48, 44, (b, w, h) => {
    const box = (u, x, half, high) => high * Math.max(0, 1 - Math.abs((u - x) / half) ** 5)
    const top = [
      (u) => box(u, 24, 17, 28) + box(u, 20, 6, 11),
      (u) => box(u, 24, 21, 15) + box(u, 13, 6, 20) + box(u, 36, 5, 14),
      (u) => 24 * Math.sqrt(Math.max(0, 1 - ((u - 24) / 22) ** 2)) + box(u, 22, 5, 9),
    ][sort]
    for (let u = 2; u < 46; u++) {
      const tall = R(top(u))
      const fold = (u + sort * 3) % 9
      b.d(ink, u, h - tall - 1, 1, tall + 1)
      b.d(fold < 2 ? '#7a6d85' : fold < 6 ? '#a898ac' : '#8d7f94', u, h - tall, 1, tall - (u % 7 === 3 ? 3 : 0))
      b.d('#dcc9ef', u, h - tall, 1, 1)
    }
    // Two feet look out from under the second.
    if (sort === 1) for (const u of [11, 33]) b.d('#7b4442', u, h - 3, 6, 3)
  }) // prettier-ignore
const [tall, twoHorns, slumped] = [0, 1, 2].map(sheeted)

/** Frames turned with their faces to the wall. */
const stacked = piece(40, 34, (b, w, h) => {
  for (const [x, tall_, wide] of [[14, 30, 24], [7, 24, 22], [1, 17, 19]]) {
    slab(b, x, h - tall_, wide, tall_, old)
    b.d('#c98b7c', x + 3, h - tall_ + 3, wide - 6, tall_ - 5)
    b.d(ink, x + (wide >> 1), h - tall_ + 3, 1, tall_ - 5)
    b.d(ink, x + 3, h - (tall_ >> 1), wide - 6, 1)
  }
}) // prettier-ignore

/** Letters on a table, open, with a paperweight that is a tooth, and a stool. */
const desk = piece(56, 30, (b, w, h) => {
  slab(b, 2, h - 20, 40, 5)
  for (const x of [5, 35]) slab(b, x, h - 16, 4, 16, old)
  for (const [x, y] of [[6, 22], [15, 21], [27, 22]]) {
    b.d(ink, x - 1, h - y - 1, 11, 3)
    b.d(paper[2], x, h - y, 9, 1)
  }
  b.d(ink, 18, h - 27, 7, 6)
  b.d('#fff9df', 19, h - 26, 5, 5)
  slab(b, 45, h - 11, 10, 4, cloth)
  for (const x of [46, 52]) b.d(ink, x, h - 7, 2, 7)
}) // prettier-ignore

/** A tea table for one who was not expecting anybody. The kettle has a knitted hat. */
const kettle = piece(24, 24, (b, w, h) => {
  round(b, 11, h, 12, (v) => 5 + 3 * Math.sin((v / 12) * 3), tin)
  b.d('#a04a68', 6, h - 15, 10, 5)
  b.d('#d07a80', 6, h - 13, 10, 1)
  b.disk('#ffcc87', 11, h - 17, 2, 2)
  b.line(ink, 19, h - 7, 22, h - 12, 2)
})

const candles = (...list) => list.map(([col, row, on, more]) => at(col, row, taper({ on, ...more })))
const jar = (radius, cord) => jam({ radius, cord })

const store = [
  // Out as long as nobody has been in there: no light comes through the boards.
  at(3, 26, jam({ radius: 70, cord: 6, when: 'sock' })),
  at(18, 24, jar(70, 20)),
  at(28, 23, jar(70, 52)),
  at(37, 25, jar(60, 36)),
  at(27, 29, sacks({ dx: -2 })),
  at(34, 29, sieve({ dx: 0 })),
  at(34, 26, years({ free: true, dy: -8, dx: 4 })),
  at(23, 25, bundles({ free: true, dy: -2, dx: 0 })),
]

const museum = [
  at(38, 40, jar(80, 20)),
  at(29, 41, jar(70, 36)),
  at(22, 41, jar(70, 52)),
  at(14, 43, jar(70, 20)),
  at(21, 48, onion({ cord: 18, sort: 2, free: true, dy: 8 })),
  candles([5, 47, 'saucer']),
  at(17, 50, hill({ free: true, dy: -2, dx: 0 })),
  at(4, 45, frames({ free: true, dy: 4, dx: 0 })),
  at(2, 51, settee({ dx: 0 })),
  at(33, 44, frames({ free: true, dy: 6, dx: 10 })),
]

const back = [
  at(8, 62, jar(80, 20)),
  at(28, 66, jar(60, 20)),
  at(37, 73, jar(60, 20)),
  candles([33, 74, 'cup']),
  at(13, 65, desk({ dx: -12 })),
  at(3, 65, stacked({ dx: 6 })),
  at(22, 75, tall({ dx: 4 })),
  at(29, 75, twoHorns()),
  at(10, 65, slumped({ dx: -8 })),
  at(36, 75, kettle({ dx: 6 })),
]

export const west = [store, museum, back]
