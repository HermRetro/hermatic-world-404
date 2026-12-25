import { ink } from '../../../art/brush.js'
import { at } from '../../kit/place.js'
import { campfire } from '../../kit/parts/fire/campfire.js'
import { sign } from '../../kit/parts/notes/sign.js'
import { jam } from '../parts/jam.js'
import { mouseDoor } from '../parts/oddlamps.js'
import { shutters } from '../parts/shutters.js'
import { taper } from '../parts/taper.js'
import { cloth, old, piece, round, slab, tin } from '../look/strokes.js'
import { source } from '../../sound/source.js'
import { signs } from '../texts.js'
import { bench, wash } from './upper.js'

// The hall is one large household: a garden on one ledge, tools on another, washing over the drop between them.
const R = Math.round

// ---- the bridge

/** Posts at both ends of the bridge, a rail of rope between them, and the week's washing on it. */
const washing = piece(178, 50, (b, w, h) => {
  const { d } = b
  for (const x of [2, 88, 172]) slab(b, x, x === 88 ? 6 : 0, 5, h - (x === 88 ? 6 : 0), old)
  for (const x of [1, 171]) slab(b, x, 0, 7, 3)
  const sag = (u) => (u < 90 ? 7 + 7 * Math.sin(((u - 4) / 86) * Math.PI) : 7 + 5 * Math.sin(((u - 90) / 84) * Math.PI))
  for (let u = 5; u < 174; u++) d('#d48a59', u, sag(u), 1, 1)
  const hung = [
    [16, 13, 17, '#dfeee0', '#c98b7c'],
    [32, 6, 13, '#c57351', '#ffcc87'],
    [40, 6, 13, '#c57351', '#ffcc87'],
    [54, 22, 14, '#6b5a8a', '#9a86b4'],
    [104, 9, 11, '#d07a80', '#fff3bb'],
    [118, 30, 21, '#b3ab70', '#7d8a63'],
    [156, 6, 14, '#3f8a8a', '#a3cfcd'],
  ]
  for (const [x, wide, long, tone, stripe] of /** @type {any[]} */ (hung)) {
    const y = R(Math.max(sag(x), sag(x + wide)))
    d(ink, x - 1, y, wide + 2, long + 1)
    d(tone, x, y, wide, long)
    // Every one of them has been mended with another.
    for (let v = 3; v < long - 1; v += 5) d(stripe, x, y + v, wide, 1)
    d(stripe, x + wide - 4, y + long - 5, 3, 4)
    for (const u of [0, wide - 1]) d('#ffcc87', x + u, y - 2, 1, 3)
  }
}, { layer: -3 }) // prettier-ignore

/** The roots that carry the bridge from below: two of them, twisted round each other, with rope where they part. */
const bearers = piece(268, 46, ({ d }) => {
  for (const [turn, tones] of /** @type {any[]} */ ([[0, ['#54303f', '#7b4442', '#a65d4a']], [Math.PI, ['#4a2c3f', '#6d3945', '#9f514b']]]))
    for (let u = 0; u < 268; u++) {
      const s = u / 267
      const bow = 4 + 26 * Math.sin(s * Math.PI)
      const y = R(bow + 4 * Math.sin(u * 0.07 + turn))
      const thick = 5 - R(2 * Math.sin(s * Math.PI))
      d(ink, u, y - 1, 1, thick + 2)
      d(tones[0], u, y, 1, thick)
      d(tones[1], u, y, 1, thick - 2)
      if ((u >> 2) % 3) d(tones[2], u, y, 1, 1)
    }
  for (let u = 34; u < 250; u += 36) {
    const y = R(4 + 26 * Math.sin((u / 267) * Math.PI))
    d('#d48a59', u, 0, 1, y)
    for (let v = 0; v < 8; v += 2) d(v % 4 ? '#d48a59' : '#ffcc87', u - 2, y - 2 + v, 6, 1)
  }
}, { layer: -3 }) // prettier-ignore

// ---- the garden on the left ledge

const cabbages = piece(92, 20, (b, w, h) => {
  for (const [x, r] of [[12, 8], [34, 9], [57, 7], [77, 9]]) {
    b.disk(ink, x, h - 6, r + 1, 7)
    b.disk('#3f6a5a', x, h - 6, r, 6)
    b.disk('#7d8a63', x - 1, h - 7, r - 2, 5)
    b.disk('#b3ab70', x - 1, h - 8, r - 5, 3)
    for (const u of [-5, 4]) b.line('#3f6a5a', x, h - 2, x + u, h - 11, 1)
  }
  // Somebody has had the third one for breakfast.
  b.disk(ink, 62, h - 12, 3, 3)
}) // prettier-ignore

const fence = piece(110, 20, (b, w, h) => {
  b.d(ink, 0, h - 13, w, 3)
  b.d('#7b4442', 0, h - 12, w, 1)
  for (let x = 2, n = 0; x < w - 4; x += 12, n++) {
    const tall = 17 - ((n * 5) % 4)
    slab(b, x, h - tall, 5, tall, n % 3 ? old : undefined)
  }
}, { layer: -3 }) // prettier-ignore

const barrow = piece(48, 26, (b, w, h) => {
  b.line(ink, 2, h - 14, 18, h - 11, 3)
  b.line('#9f514b', 2, h - 14, 18, h - 11, 1)
  for (let v = 0; v < 11; v++) {
    b.d(ink, 11 + (v >> 1), h - 18 + v, 31 - v)
    if (v) b.d('#6d3945', 12 + (v >> 1), h - 18 + v, 29 - v)
  }
  b.d('#ffcc87', 12, h - 17, 29, 1)
  b.disk('#54404a', 26, h - 18, 11, 4)
  b.disk('#7b5548', 24, h - 19, 7, 2)
  b.line(ink, 17, h - 8, 14, h - 1, 2)
  b.disk(ink, 39, h - 5, 5, 5)
  b.disk('#c57351', 39, h - 5, 3, 3)
  b.d(ink, 38, h - 6, 2, 2)
})

/** For the birds, of whom there are none under the ground. It is there all the same, and it has a scarf. */
const scarecrow = piece(34, 48, (b, w, h) => {
  slab(b, 15, 10, 4, h - 10, old)
  slab(b, 2, 20, 30, 4, old)
  for (let v = 0; v < 17; v++)
    b.d(v % 5 === 4 ? '#7b4442' : '#56685a', 9 - (v >> 3), 21 + v, 16 + 2 * (v >> 3))
  b.disk(ink, 17, 11, 7, 7)
  b.disk('#e3b98f', 17, 11, 6, 6)
  for (const u of [14, 19]) b.d(ink, u, 9, 2, 2)
  b.d(ink, 14, 14, 6, 1)
  b.d('#a04a68', 10, 18, 14, 3)
  b.d('#d07a80', 21, 20, 3, 10)
  b.d(ink, 8, 4, 18, 2)
  b.d('#8d6a5a', 11, 0, 12, 4)
})

// ---- what stands on the other ledges

/** A shelf in the bark with jars on it. What is in them had better stay in them. */
const shelf = piece(50, 24, (b, w, h) => {
  slab(b, 0, h - 5, w, 4)
  for (const x of [5, w - 8]) b.line(ink, x, h - 1, x + 3, h + 4, 2)
  for (const [x, tall, wide, tone] of /** @type {any[]} */ ([[3, 12, 9, '#a04a68'], [14, 9, 10, '#b3ab70'], [27, 15, 8, '#3f8a8a'], [38, 10, 9, '#e8804a']])) {
    b.d(ink, x, h - 5 - tall, wide, tall)
    b.d('#6d87a0', x + 1, h - 4 - tall, wide - 2, tall - 2)
    b.d(tone, x + 1, h - tall, wide - 2, tall - 6)
    b.d('#dfeee0', x + 1, h - 4 - tall, 1, tall - 2)
    b.d('#ffcc87', x, h - 6 - tall, wide, 2)
  }
}) // prettier-ignore

const sawhorse = piece(52, 30, (b, w, h) => {
  for (const x of [10, 38]) for (const lean of [-6, 6]) {
    b.line(ink, x, h - 14, x + lean, h - 1, 3)
    b.line('#9f514b', x, h - 14, x + lean, h - 1, 1)
  }
  slab(b, 0, h - 19, w, 6)
  // The saw is still in it. It was only going to be a short rest.
  for (let v = 0; v < 13; v++) b.d(v % 2 ? '#8a7f9e' : '#e8d8c8', 28 + (v >> 2), h - 28 + v, 3, 1)
  slab(b, 25, h - 30, 9, 4, old)
  b.d('#ffcc87', 23, h - 2, 9, 2)
  b.d('#e3b98f', 20, h - 1, 16, 1)
}) // prettier-ignore

const barrels = piece(46, 38, (b, w, h) => {
  const barrel = (x, y, tall, r) => {
    round(b, x, y, tall, (v) => r - 2 + 3 * Math.sin((v / tall) * Math.PI), old)
    for (const v of [4, tall - 5]) b.d('#8a7f9e', x - r, y - tall + v, 2 * r, 1)
  }
  barrel(12, h, 22, 10)
  barrel(34, h, 19, 9)
  barrel(24, h - 20, 16, 7)
  b.d('#554766', 33, h - 6, 5, 2)
  b.d('#7fb6bd', 36, h - 4, 1, 3)
}) // prettier-ignore

const washtub = piece(36, 28, (b, w, h) => {
  // The board to rub on stands in it, and a shirt has been forgotten.
  slab(b, 12, 0, 13, 20)
  for (let v = 4; v < 15; v += 3) b.d(ink, 14, v, 9, 1)
  round(b, 18, h, 13, (v) => 16 - v * 0.25, tin)
  b.d('#a3cfcd', 4, h - 12, 28, 1)
  for (const [u, r] of [[7, 3], [12, 2], [28, 3]]) b.disk('#dfeee0', u, h - 14, r, r - 1)
  b.d('#a04a68', 26, h - 14, 6, 9)
}) // prettier-ignore

/** Half a log to sit on, worn smooth. */
const seat = piece(38, 12, (b, w, h) => {
  slab(b, 0, h - 10, w, 6)
  for (const x of [5, w - 10]) slab(b, x, h - 5, 5, 5, old)
  b.disk('#c57351', w - 4, h - 7, 2, 2)
})

/** Something on a plank: a hammer, a lunch, a pot of nails. Whoever left it is coming back. */
const left = (sort) =>
  piece(22, 14, (b, w, h) => {
    if (sort === 'hammer') {
      b.d(ink, 2, h - 4, 15, 3)
      b.d('#c57351', 3, h - 3, 13, 1)
      b.d(ink, 14, h - 8, 5, 8)
      b.d('#8a7f9e', 15, h - 7, 3, 6)
    } else if (sort === 'pot') {
      for (const u of [7, 10, 13]) b.line('#e8d8c8', 11, h - 6, u, h - 13, 1)
      round(b, 11, h, 9, (v) => 5 - v * 0.1, tin)
    } else {
      b.disk(ink, 9, h - 5, 6, 5)
      b.disk('#d07a80', 9, h - 5, 5, 4)
      for (const u of [6, 9, 12]) b.d('#fff3bb', u, h - 6, 1, 1)
      b.line('#d07a80', 9, h - 9, 14, h - 12, 2)
    }
  })
const [hammer, nails, lunch] = ['hammer', 'pot', 'lunch'].map(left)

/** Spades with their blades down, and one with its blade up. */
const spades = piece(34, 44, (b, w, h) => {
  for (const [x, lean, flip] of /** @type {any[]} */ ([[6, 3, 0], [16, 1, 1], [26, -2, 0]])) {
    b.line(ink, x, h - 6, x + lean, 6, 3)
    b.line('#d08a5c', x, h - 6, x + lean, 6, 1)
    const [bx, by] = flip ? [x + lean, 10] : [x, h - 2]
    b.d(ink, bx - 4, by - 9, 9, 11)
    b.d('#8a7f9e', bx - 3, by - 8, 7, 9)
    b.d('#e8d8c8', bx - 3, by - 8, 2, 9)
    if (!flip) slab(b, x + lean - 3, 3, 7, 3, old)
  }
}, { layer: -3 }) // prettier-ignore

/** A small hole for looking out, with a flower in it, at the door of people who sell tickets. */
const plant = piece(30, 40, (b, w, h) => {
  round(b, 15, h, 13, (v) => (v < 3 ? 9 : 8 - v * 0.2), cloth)
  for (const [u, tall] of [[-10, 18], [-5, 26], [1, 24], [7, 20], [11, 13]]) {
    b.line('#3f6a5a', 15, h - 12, 15 + u, h - 12 - tall, 1)
    b.disk(u % 2 ? '#7d8a63' : '#56685a', 15 + u, h - 12 - tall, 3, 5)
  }
}) // prettier-ignore

const woodpile = piece(40, 22, (b, w, h) => {
  for (const [x, y] of [[6, 5], [16, 5], [26, 5], [35, 5], [11, 13], [21, 13], [30, 13], [16, 20]]) {
    b.disk(ink, x, h - y, 5, 5)
    b.disk('#9f514b', x, h - y, 4, 4)
    b.disk('#e3b98f', x - 1, h - y, 2, 2)
  }
}) // prettier-ignore

const candles = (...list) => list.map(([col, row, on, more]) => at(col, row, taper({ on, ...more })))

/** What they have dug out of the new hall so far: earth, and what was lying in it. */
const spoil = piece(92, 40, (b, w, h) => {
  // An umbrella, a spoon and the back of a chair stick out, as they came.
  b.line(ink, 25, h - 12, 15, h - 35, 3)
  b.line('#e3b98f', 25, h - 12, 15, h - 35, 1)
  b.d('#e3b98f', 11, h - 37, 5, 1)
  b.d('#e3b98f', 10, h - 36, 1, 4)
  for (const x of [48, 60]) slab(b, x, h - 38, 4, 24, old)
  for (const y of [34, 27]) slab(b, 47, h - y, 18, 4, old)
  b.line(ink, 72, h - 10, 79, h - 25, 3)
  b.line('#e8d8c8', 72, h - 10, 79, h - 25, 1)
  b.disk(ink, 80, h - 27, 4, 5)
  b.disk('#8a7f9e', 80, h - 27, 3, 4)
  b.d('#e8d8c8', 78, h - 30, 2, 3)
  const top = (u) => R(21 * Math.sin((Math.PI * (u + 1)) / (w + 1)) ** 0.8 + 2 * Math.sin(u * 0.45))
  for (let u = 0; u < w; u++) {
    const tall = Math.max(2, top(u))
    b.d(ink, u, h - tall - 1, 1, tall + 1)
    b.d('#54303f', u, h - tall, 1, tall)
    b.d('#7b4442', u, h - tall, 1, Math.min(tall, 5 + (u * 7) % 4))
    b.d(u < w * 0.6 ? '#c57351' : '#9f514b', u, h - tall)
  }
  // A clock, still going for all anybody knows.
  b.disk(ink, 38, h - 11, 8, 8)
  b.disk('#c57351', 38, h - 11, 7, 7)
  b.disk('#fff3bb', 38, h - 11, 5, 5)
  b.d(ink, 38, h - 15, 1, 5)
  b.d(ink, 38, h - 11, 4)
  for (const [u, v] of [[14, 6], [56, 9], [66, 5], [28, 4], [76, 7]]) b.d('#a65d4a', u, h - v, 3, 2)
}) // prettier-ignore

/** The plan of the new hall. The hill they are digging under is on it, and nobody has turned the sheet round. */
const plan = piece(66, 50, (b, w, h) => {
  for (const [from, to] of [[16, 7], [50, 59]]) {
    b.line(ink, from, 36, to, h - 1, 3)
    b.line('#9f514b', from, 36, to, h - 1, 1)
  }
  slab(b, 2, 0, 62, 38)
  b.d(ink, 4, 2, 58, 33)
  b.d('#3a5273', 5, 3, 56, 31)
  // For whoever builds here it is a hill with a hole in it: brow, nose, lips, a beard, a belly and two feet.
  const hill = [22, 19, 17, 16, 15, 15, 14, 15, 13, 10, 8, 7, 8, 13, 14, 13, 13, 14, 13, 13, 14, 12, 12, 13, 15, 16, 17, 17, 16, 15,
    14, 13, 12, 12, 11, 11, 11, 11, 12, 12, 13, 14, 15, 16, 17, 17, 14, 12, 11, 13, 18, 22]
  hill.forEach((v, n) => {
    b.d('#4a6a8a', 7 + n, 3 + v, 1, 25 - v)
    b.d('#e8f0f4', 7 + n, 3 + Math.min(v, hill[n + 1] ?? v), 1, Math.max(1, Math.abs(v - (hill[n + 1] ?? v))))
  })
  // The hole goes in where the ear is, and there are crosses where they have heard something.
  b.disk('#e8f0f4', 14, 24, 3, 3)
  b.disk('#3a5273', 14, 24, 2, 2)
  for (let n = 0; n < 36; n += 4) b.d('#8fb0c4', 20 + n, 24, 2)
  for (const u of [28, 43]) for (const [x, y] of [[0, 0], [2, 0], [1, 1], [0, 2], [2, 2]]) b.d('#ffcc87', u + x, 18 + y)
  b.d(ink, 0, 35, 66, 5)
  b.d('#c57351', 1, 36, 64, 3)
  b.d('#ffcc87', 1, 36, 64)
}) // prettier-ignore

const west = [
  candles([43, 29, 'saucer'], [50, 37, 'cup'], [46, 43, 'tin', { dx: 4 }]),
  at(48, 29, fence({ dy: 1 })),
  at(47, 29, cabbages({ dy: 1 })),
  at(53, 29, scarecrow({ dx: 2, dy: 1 })),
  at(55, 29, barrow({ dx: 14 })),
  at(65, 29, washing({ dx: -8 })),
  at(66, 31, bearers({ free: true, dy: 14, dx: -6 })),
  at(47, 35, shelf({ free: true, dy: 4 })),
  at(41, 37, woodpile({ dx: 6 })),
  at(48, 43, plant({ dx: 8 })),
  at(43, 43, bench()),
  at(59, 43, nails()),
]

const east = [
  candles([110, 27, 'books'], [117, 35, 'bottle'], [115, 43, 'lid']),
  at(107, 27, sawhorse({ dx: 6 })),
  at(113, 35, barrels()),
  at(111, 35, spades({ dx: -10 })),
  at(107, 43, washtub()),
  at(111, 40, wash({ free: true, dy: 0 })),
  at(90, 43, hammer()),
  at(93, 46, lunch({ dx: 4 })),
  at(106, 37, nails()),
]

// Six windows in the great root. Somebody is at home behind all of them.
const root = [
  at(75, 27, shutters({ up: 92 })),
  at(84, 42, shutters({ up: 170 })),
  at(75, 42, shutters({ up: 118, curtain: true })),
  at(86, 42, shutters({ up: 92 })),
  at(76, 55, shutters({ up: 104 })),
  at(84, 55, shutters({ up: 138, curtain: true })),
  at(80, 42, sign({ text: signs.taproot, look: 'panel', stuff: 'wood', up: 84 })),
  candles([78, 27, 'spoon', { dy: -34 }], [82, 42, 'spoon', { dy: -40 }]),
]

const below = [
  at(51, 55, spoil({ dx: 0 })),
  at(57, 54, plan({ dx: 2, dy: 3 })),
  at(73, 55, mouseDoor(), source({ sound: 'mouse', every: 9, hidden: true })),
  candles([116, 55, 'thimble']),
  at(76, 52, jam({ radius: 70, cord: 212 })),
  at(101, 55, campfire({ n: 2 })),
  at(98, 55, seat({ dx: 4 })),
  at(106, 54, seat()),
  at(112, 55, woodpile()),
]

export const hall = [west, root, east, below]
