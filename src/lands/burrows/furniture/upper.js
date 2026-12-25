import { ink } from '../../../art/brush.js'
import { at } from '../../kit/place.js'
import { campfire } from '../../kit/parts/fire/campfire.js'
import { glow } from '../../kit/parts/lamps/glow.js'
import { jam } from '../parts/jam.js'
import { mouseDoor, onion } from '../parts/oddlamps.js'
import { roundDoor } from '../parts/rounddoor.js'
import { shaftlight } from '../parts/shaftlight.js'
import { taper } from '../parts/taper.js'
import { cloth, nail, old, piece, round, sack, slab } from '../look/strokes.js'
import { source } from '../../sound/source.js'
import { signs } from '../texts.js'

// Under the grass: a front hall, beams with onions on them, a street of rabbits, and a cave where somebody waits.
const R = Math.round

const green = ['#3d4a50', '#56685a', '#7d8a63']
const plum = ['#4a3a66', '#6b5a8a', '#9a86b4']

// Pegs at the height of a mole, and one a good deal higher, for the visitor who has never come back for his coat.
const coats = piece(84, 58, ({ d, line }) => {
  const b = { d, line }
  slab(b, 0, 20, 62, 5, old)
  for (const [n, [dark, light, rim]] of [cloth, green, sack, plum].entries()) {
    const x = 8 + n * 14
    nail(b, x, 23)
    const long = [16, 20, 14, 18][n]
    for (let v = 0; v < long; v++) {
      const half = 2 + Math.min(3, R(v * 0.5))
      d(ink, x - half - 1, 25 + v, 2 * half + 3)
      d(dark, x - half, 25 + v, 2 * half + 1)
      d(light, x - half, 25 + v, half)
    }
    d(rim, x - 1, 25, 3, 1)
    d(ink, x - 6, 25 + long, 13, 1)
    for (let v = 5; v < long - 2; v += 5) d(rim, x + 1, 25 + v, 1, 1)
  }
  // His hung on a branch, because no peg would hold it: long, wide, moth-eaten.
  nail(b, 74, 2)
  for (let v = 0; v < 50; v++) {
    const half = v < 2 ? 2 : v < 5 ? 5 : 7 + (v > 30 ? 1 : 0)
    d(ink, 74 - half - 1, 4 + v, 2 * half + 3)
    d('#4b2f47', 74 - half, 4 + v, 2 * half + 1)
    d('#6b4456', 74 - half, 4 + v, R(half * 0.8))
  }
  d(ink, 65, 54, 19, 1)
  d(ink, 74, 8, 1, 46)
  for (const [u, v] of [[70, 20], [78, 33], [69, 41]]) d(ink, u, v, 2, 2)
  for (const v of [16, 26, 36]) d('#ffcc87', 76, v, 1, 1)
}) // prettier-ignore

/** An old boot is as good for sticks as for a foot. */
const sticks = piece(24, 46, (b, w, h) => {
  for (const [u, top, lean, tone] of /** @type {any[]} */ ([[8, 6, 3, '#a65d4a'], [11, 0, -2, '#d08a5c'], [14, 9, 4, '#7b4442']])) {
    b.line(ink, u - 1, h - 12, u + lean - 1, top + 2, 3)
    b.line(tone, u, h - 12, u + lean, top + 2, 1)
    b.d(ink, u + lean - 3, top, 7, 3)
    b.d(tone, u + lean - 2, top + 1, 5, 1)
  }
  round(b, 11, h, 17, (v) => (v > 11 ? 6 : 5), old)
  b.d(ink, 12, h - 7, 11, 7)
  b.d('#54303f', 12, h - 6, 10, 5)
  b.d('#7b4442', 12, h - 6, 9, 2)
  b.d('#c57351', 6, h - 16, 10, 1)
}) // prettier-ignore

/** Two small cases with somebody's whole life in them. */
const cases = piece(30, 24, (b, w, h) => {
  slab(b, 0, h - 12, 27, 12, old)
  slab(b, 5, h - 22, 19, 11, ['#3d4a50', '#56685a', '#b3ab70'])
  for (const [x, y] of [[8, h - 12], [18, h - 12], [9, h - 22], [18, h - 22]]) b.d('#2b1a33', x, y + 1, 2, 9) // prettier-ignore
  b.d(ink, 11, h - 24, 7, 2)
  b.d('#ffcc87', 13, h - 7, 2, 2)
})

/** The founder. He is on the wall with all his medals, and the nail has given a little. */
const portrait = piece(30, 34, (b) => {
  nail(b, 15, 2)
  for (let u = 0; u < 26; u++) {
    const v = 6 + R(u * 0.12)
    b.d(ink, 2 + u, v, 1, 25)
    b.d('#c57351', 2 + u, v + 1, 1, 23)
    if (u > 2 && u < 23) b.d('#33203f', 2 + u, v + 4, 1, 17)
    b.d('#ffcc87', 2 + u, v + 1, 1, 1)
  }
  b.line('#8a7f9e', 15, 3, 6, 7, 1)
  b.line('#8a7f9e', 15, 3, 24, 9, 1)
  b.disk('#6b4456', 15, 22, 6, 7)
  b.disk('#8a5a62', 14, 18, 4, 4)
  b.d('#f39b9b', 17, 18, 3, 2)
  b.d('#fff3bb', 14, 17, 1, 1)
  for (const u of [11, 14, 17]) b.d('#ffc75e', u, 24, 2, 2)
})

export const rug = piece(58, 5, ({ d }) => {
  d(ink, 1, 1, 56, 4)
  for (let u = 0; u < 54; u++) d(['#7a3458', '#7a3458', '#a04a68', '#c57351'][(u >> 2) % 4], 2 + u, 2, 1, 2)
  for (let v = 1; v < 5; v++) for (const u of [0, 57]) d(v % 2 ? '#e3b98f' : ink, u, v, 1, 1)
}) // prettier-ignore

// ---- the beams

/** Onions in a plait, or whatever else has to stay dry and out of reach. */
const plait = (long, seed) =>
  piece(18, long, ({ d, disk }) => {
    for (let v = 0; v < long - 6; v++) d(v % 4 < 2 ? '#7d8a63' : '#56685a', 8 + (v % 3), v, 2, 1)
    for (let v = 8, n = seed; v < long - 4; v += 6, n++) {
      const x = 9 + (n % 2 ? 4 : -4)
      disk(ink, x, v, 4, 4)
      disk(n % 3 ? '#c5653f' : '#a04a68', x, v, 3, 3)
      d('#ffcc87', x - 2, v - 2, 2, 1)
      d('#7d8a63', x, v - 4, 1, 2)
    }
  })
const plaits = [plait(34, 0), plait(46, 1), plait(28, 2)]

export const baskets = piece(44, 44, (b, w, h) => {
  const basket = (x, y, r, tall) => {
    round(b, x, y, tall, (v) => r - v * 0.22, sack)
    for (let v = 3; v < tall - 1; v += 3)
      for (let u = -r + 2 + (v % 2) * 2; u < r - 2; u += 4) b.d('#8d6a5a', x + u, y - tall + v, 2, 1)
  }
  basket(12, h, 11, 15)
  basket(33, h, 9, 13)
  basket(20, h - 14, 10, 13)
  // The topmost is full of something that looks back.
  b.disk(ink, 20, h - 28, 8, 5)
  b.disk('#54404a', 20, h - 28, 7, 4)
  for (const u of [16, 22]) b.d('#fff3bb', u, h - 30, 2, 1)
})

/** Two hooks, a net between them, and in it whatever was too good to be thrown away. */
const net = piece(64, 34, ({ d, line, disk }) => {
  for (const x of [3, 60]) d(ink, x - 1, 0, 3, 4)
  const sag = (u) => 26 * Math.sin(((u - 3) / 57) * Math.PI)
  disk(ink, 24, 20, 8, 7)
  disk('#5f3444', 24, 20, 7, 6)
  d(ink, 32, 12, 15, 12)
  d('#3f7083', 33, 13, 13, 10)
  d('#7fb6bd', 33, 13, 13, 1)
  disk(ink, 42, 9, 5, 5)
  disk('#c57351', 42, 9, 4, 4)
  for (let u = 3; u <= 60; u++) {
    d('#d48a59', u, 1 + sag(u), 1, 1)
    if (u % 6 < 1) line('#b9805e', u, 1 + sag(u), u + 4, Math.max(2, sag(u) - 9), 1)
    if (u % 6 === 3) line('#8d5f52', u, 1 + sag(u), u - 4, Math.max(2, sag(u) - 9), 1)
  }
})

// ---- the street

const letterbox = piece(16, 30, (b, w, h) => {
  slab(b, 6, 9, 4, h - 9, old)
  slab(b, 0, 0, 16, 11, cloth)
  b.d(ink, 3, 4, 8, 2)
  // Somebody has written so much that it does not shut.
  b.d('#fff3bb', 4, 1, 6, 4)
  b.d('#c08a6a', 4, 4, 6, 1)
  b.d(ink, 13, 0, 1, 2)
})

/** Milk, at the door of whoever is still asleep. */
export const milk = piece(18, 14, ({ d }, w, h) => {
  for (const [x, full] of [[1, 9], [7, 9], [13, 2]]) {
    d(ink, x, h - 11, 5, 11)
    d(ink, x + 1, h - 14, 3, 3)
    d('#6d87a0', x + 1, h - 10, 3, 9)
    d('#fff9df', x + 1, h - 1 - full, 3, full)
    d('#c9d7e8', x + 1, h - 10, 1, 9)
    d('#d07a80', x + 1, h - 14, 3, 1)
  }
}) // prettier-ignore

const flowerpot = (sort) =>
  piece(20, 30, (b, w, h) => {
    round(b, 10, h, 10, (v) => (v < 3 ? 7 : 6 - (v - 3) * 0.2))
    if (sort) {
      // A radish that they are proud of.
      b.disk('#a04a68', 10, h - 11, 4, 3)
      for (const [u, tall] of [[-5, 12], [-2, 16], [2, 15], [5, 11]]) {
        b.line('#56685a', 10, h - 13, 10 + u, h - 13 - tall, 1)
        b.disk('#7d8a63', 10 + u, h - 13 - tall, 2, 3)
      }
    } else {
      for (const [u, tall] of [[-6, 10], [-3, 14], [0, 12], [3, 15], [6, 9]]) b.line(u % 2 ? '#7d8a63' : '#56685a', 10, h - 10, 10 + u, h - 10 - tall, 1)
      b.d('#e8a95e', 5, h - 25, 3, 3)
      b.d('#e8a95e', 13, h - 26, 3, 3)
    }
  }) // prettier-ignore
const [greens, radish] = [flowerpot(0), flowerpot(1)]

export const broom = piece(14, 40, ({ d, line }, w, h) => {
  line(ink, 9, h - 10, 3, 0, 3)
  line('#d08a5c', 10, h - 10, 4, 0, 1)
  for (let v = 0; v < 11; v++) {
    d(ink, 7 - (v >> 2), h - 11 + v, 6 + (v >> 1))
    d(v % 3 ? '#b98d6c' : '#e3c08f', 8 - (v >> 2), h - 11 + v, 4 + (v >> 1))
  }
  d('#a04a68', 7, h - 9, 6, 1)
})

export const crate = piece(34, 24, (b, w, h) => {
  // Carrots. What else.
  for (let n = 0; n < 7; n++) {
    const x = 4 + n * 4
    b.d(ink, x - 1, h - 17 - (n % 3), 5, 6)
    b.d(n % 2 ? '#e8804a' : '#ff994c', x, h - 16 - (n % 3), 3, 5)
    b.line('#7d8a63', x + 1, h - 17 - (n % 3), x + (n % 2 ? 3 : -1), h - 22 - (n % 2), 1)
  }
  slab(b, 0, h - 13, 34, 13)
  b.d(ink, 1, h - 7, 32, 1)
  for (const x of [3, 29]) for (const y of [10, 4]) b.d('#ffcc87', x, h - y, 1, 1)
})

export const bench = piece(40, 13, (b, w, h) => {
  slab(b, 0, 0, w, 5)
  for (const x of [4, w - 9]) slab(b, x, 4, 5, h - 4, old)
  // A cushion with a dent as wide as a rabbit.
  b.d(ink, 20, 0, 14, 2)
  b.d('#a04a68', 21, 0, 12, 1)
})

/** Garments no longer than a hand, on a string between two nails. */
export const wash = piece(96, 26, ({ d }) => {
  const line = (u) => 2 + R(5 * Math.sin((u / 95) * Math.PI))
  for (let u = 0; u < 96; u++) d('#d48a59', u, line(u), 1, 1)
  for (const u of [0, 94]) d(ink, u, 0, 2, 4)
  const hung = [[8, 'sock', '#c57351'], [15, 'sock', '#c57351'], [26, 'shirt', '#dfeee0'], [44, 'sock', '#6b5a8a'], [52, 'shirt', '#d07a80'], [70, 'cloth', '#b3ab70'], [84, 'sock', '#e3b98f']]
  for (const [u, sort, tone] of /** @type {any[]} */ (hung)) {
    const y = line(u) + 1
    if (sort === 'sock') {
      d(ink, u - 1, y, 6, 9)
      d(ink, u + 1, y + 6, 7, 5)
      d(tone, u, y, 4, 8)
      d(tone, u + 1, y + 7, 6, 3)
      d('#fff3bb', u, y + 2, 4, 1)
    } else if (sort === 'shirt') {
      d(ink, u - 4, y, 17, 6)
      d(ink, u - 1, y, 11, 14)
      d(tone, u - 3, y, 15, 5)
      d(tone, u, y, 9, 13)
      d(ink, u + 3, y, 3, 2)
    } else {
      d(ink, u - 1, y, 12, 12)
      d(tone, u, y, 10, 11)
      for (let v = 1; v < 11; v += 3) d('#7d8a63', u, y + v, 10, 1)
    }
    d('#ffcc87', u, y - 1, 1, 2)
  }
}) // prettier-ignore

// ---- where the hare waits

/** Four strokes and one across, four strokes and one across. He has been counting something. */
const tally = piece(92, 44, ({ d, line }) => {
  for (let r = 0; r < 4; r++)
    for (let n = 0; n < 7 - (r === 3 ? 4 : 0); n++) {
      const [x, y] = [2 + n * 13 + (r % 2), 1 + r * 11]
      const tone = r === 3 ? '#a3cfcd' : r === 2 ? '#7fb6bd' : '#5f97a5'
      for (let u = 0; u < 4; u++) line(tone, x + u * 2, y + (u % 2), x + u * 2 - (n % 2), y + 7, 1)
      if (r < 3 || n < 2) line(tone, x - 2, y + 6, x + 8, y + 1, 1)
    }
})

const cairn = (sizes) =>
  piece(26, 34, (b, w, h) => {
    let y = h
    for (const [r, tall, lean] of sizes) {
      b.disk(ink, 13 + lean, y - tall, r + 1, tall + 1)
      b.disk('#43587a', 13 + lean, y - tall, r, tall)
      b.disk('#5f7f94', 12 + lean, y - tall - 1, r - 2, tall - 1)
      b.d('#dfeee0', 13 + lean - r + 2, y - 2 * tall, r, 1)
      y -= 2 * tall
    }
  })
const cairns = [
  cairn([[10, 4, 0], [7, 3, 1], [5, 3, -1], [3, 2, 1]]),
  cairn([[8, 3, 0], [6, 3, -1], [3, 2, 0]]),
  cairn([[7, 3, 0]]),
] // prettier-ignore

const fern = piece(48, 28, ({ d, line }, w, h) => {
  for (const [lean, tall] of [[-19, 13], [-11, 20], [-2, 25], [9, 21], [18, 12]]) {
    const at = (s) => [24 + lean * s * s, h - 1 - tall * s]
    for (let v = 0; v < tall; v++) {
      const [x, y] = at(v / tall)
      d('#26505c', x, y, 2, 1)
      if (v % 3 || v < 4) continue
      // Its leaves point the way it bends, and get smaller towards the tip.
      const long = 1 + 5 * (1 - v / tall)
      const way = lean < 0 ? -1 : 1
      line('#3f8a8a', x, y, x + way * long, y - long * 0.5, 1)
      line('#5fa89c', x, y, x - way * long * 0.7, y - long * 0.8, 1)
      d('#a3cfcd', x + way * long, y - long * 0.5, 1, 1)
    }
  }
}) // prettier-ignore

const candles = (...list) => list.map(([col, row, on, more]) => at(col, row, taper({ on, ...more })))
const jar = (radius, cord) => jam({ radius, cord })
const moss = (radius) => glow({ look: 'moss', mood: 'calm', radius })

const moleEnd = [
  at(141, 14, campfire({ n: 1 })),
  at(127, 14, rug({ dx: 8, dy: 1 })),
  at(129, 2, piece(26, 12, (b) => {
    // Nailed to the shaft, for whoever sleeps on his way.
    slab(b, 0, 0, 26, 5)
    b.line(ink, 22, 5, 12, 11, 3)
    b.line('#9f514b', 22, 5, 13, 11, 1)
  })({ free: true, dy: 12, dx: -5 })),
  at(138, 11, coats({ free: true, dy: 26, dx: 6 })),
  at(131, 14, sticks({ dx: -12 })),
  at(145, 14, cases({ dx: -10 })),
  at(145, 11, portrait({ free: true, dx: -10, dy: 6 })),
  at(131, 6, jar(70, 52)),
  at(149, 8, jar(60, 36)),
  candles([157, 14, 'lid']),
] // prettier-ignore

const rafters = [
  at(82, 9, jar(70, 68)),
  at(116, 9, jar(70, 36)),
  candles([102, 14, 'bottle']),
  at(94, 9, onion({ cord: 12, sort: 0, free: true, dy: 8 })),
  at(101, 9, onion({ cord: 26, sort: 1, free: true, dy: 8 })),
  at(117, 14, baskets({ dx: -4 })),
  at(85, 11, plaits[1]({ free: true, dy: 26 })),
  at(87, 11, plaits[2]({ free: true, dy: 8 })),
  at(103, 10, net({ free: true, dy: 20, dx: 14 })),
]

// Behind these live the rabbits. Nobody has ever got the numbers to come out right.
const [one, two, three, third, five, again] = signs.rabbitRow
const doors = [
  at(43, 14, roundDoor({ number: one })),
  at(53, 15, roundDoor({ number: two })),
  at(62, 14, roundDoor({ number: three })),
  at(54, 9, roundDoor({ number: third })),
  at(67, 9, roundDoor({ number: five })),
  at(61, 4, roundDoor({ number: again, half: 11 })),
]
const row = [
  doors,
  at(74, 2, jar(60, 20)),
  at(50, 7, jar(60, 20)),
  at(75, 7, jar(60, 20)),
  at(77, 11, jar(60, 36)),
  candles([49, 4, 'lid'], [48, 14, 'saucer']),
  at(58, 14, mouseDoor(), source({ sound: 'mouse', every: 7, hidden: true })),
  at(41, 14, milk({ dx: -2 })),
  at(50, 14, letterbox({ dx: -4 })),
  at(56, 14, radish({ dx: 6 })),
  at(60, 14, broom()),
  at(66, 13, bench({ dx: 8 })),
  at(71, 14, crate()),
  at(51, 9, greens()),
  at(70, 9, milk({ dx: 2 })),
  at(56, 4, crate({ dx: -6 })),
  at(64, 4, greens({ dx: -4 })),
  at(54, 3, wash({ free: true, dy: 0 })),
]

const hare = [
  at(16, 14, shaftlight({ dx: 0 })),
  at(27, 14, moss(60)),
  at(7, 14, moss(60)),
  at(25, 11, tally({ free: true, dx: 10, dy: 14 })),
  at(23, 13, cairns[0]({ dx: 4 })),
  at(26, 14, cairns[1]({ dx: -4 })),
  at(9, 14, cairns[2]()),
  at(19, 14, fern({ dx: -4 })),
  at(12, 13, fern({ dx: -12 })),
]

export const upper = [moleEnd, rafters, row, hare]
