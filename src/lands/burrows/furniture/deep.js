import { ink } from '../../../art/brush.js'
import { at } from '../../kit/place.js'
import { campfire } from '../../kit/parts/fire/campfire.js'
import { glow } from '../../kit/parts/lamps/glow.js'
import { features } from '../parts/features.js'
import { jam } from '../parts/jam.js'
import { needles } from '../parts/needles.js'
import { onlookers } from '../parts/onlookers.js'
import { taper } from '../parts/taper.js'
import { cloth, old, piece, round, sack, slab, tin } from '../look/strokes.js'

// Where they cook, where the small ones sleep, and him.
const R = Math.round

// ---- the kitchen

/** Plates in a rack, a handkerchief over the rail, and ladles by size. */
const rack = piece(70, 36, (b, w, h) => {
  slab(b, 0, h - 10, w, 4)
  for (const x of [0, w - 5]) slab(b, x, h - 34, 5, 30, old)
  for (let n = 0; n < 6; n++) {
    const x = 11 + n * 9
    b.disk(ink, x, h - 19, 4, 9)
    b.disk(n === 4 ? '#c98b7c' : '#dfeee0', x, h - 19, 3, 8)
    b.disk('#8d7f94', x + 1, h - 19, 1, 5)
  }
  b.d('#a04a68', 40, h - 6, 14, 6)
  b.d('#d07a80', 40, h - 4, 14, 1)
}, { layer: -3 }) // prettier-ignore

const ladles = piece(46, 24, (b) => {
  slab(b, 0, 0, 46, 4)
  for (let n = 0; n < 4; n++) {
    const [x, long] = [6 + n * 11, 9 + n * 2]
    b.d(ink, x - 1, 3, 3, long)
    b.d('#c9b3c0', x, 3, 1, long)
    b.disk(ink, x + 1, 4 + long, 4, 4)
    b.disk('#8a7f9e', x + 1, 4 + long, 3, 3)
    b.d('#e8d8c8', x - 1, 2 + long, 2, 1)
  }
}, { layer: -3 }) // prettier-ignore

/** A mop and its pail. There has been a use for them every day since the first drip. */
const mop = piece(32, 46, (b, w, h) => {
  b.line(ink, 9, h - 12, 15, 0, 3)
  b.line('#d08a5c', 9, h - 12, 15, 0, 1)
  for (let v = 0; v < 13; v++) for (let u = -5; u < 6; u++) if ((u + v) % 3) b.d(u % 2 ? '#a898ac' : '#dfeee0', 8 + u - (v >> 3), h - 13 + v, 1, 1)
  round(b, 23, h, 13, (v) => 7 - v * 0.15, tin)
  b.d('#7fb6bd', 17, h - 12, 12, 1)
}) // prettier-ignore

/** Towels on a string over the bath, for somebody who has not climbed out yet. */
const towels = piece(80, 34, ({ d }) => {
  const sag = (u) => 2 + R(6 * Math.sin((u / 79) * Math.PI))
  for (let u = 0; u < 80; u++) d('#d48a59', u, sag(u), 1, 1)
  for (const u of [0, 78]) d(ink, u, 0, 2, 5)
  for (const [x, wide, long, tone, stripe] of /** @type {any[]} */ ([[10, 18, 20, '#dfeee0', '#a04a68'], [36, 14, 14, '#7fb6bd', '#dfeee0'], [57, 13, 18, '#e3b98f', '#c57351']])) {
    const y = sag(x + wide / 2) + 1
    d(ink, x - 1, y, wide + 2, long + 1)
    d(tone, x, y, wide, long)
    d(stripe, x, y + long - 6, wide, 2)
  }
}, { layer: -3 }) // prettier-ignore

// ---- the ward

/** A stove made of a tin, with a pipe up into the roof. Behind its little door is the fire. */
const stove = piece(48, 184, (b, w, h) => {
  b.d(ink, 20, 0, 9, h - 36)
  b.d('#554766', 21, 0, 7, h - 36)
  b.d('#8a7f9e', 21, 0, 2, h - 36)
  for (let v = 14; v < h - 40; v += 26) b.d('#c9b3c0', 20, v, 9, 2)
  round(b, 24, h - 3, 36, (v) => 14 + 4 * Math.sin((v / 36) * 3), tin)
  b.disk(ink, 24, h - 17, 10, 10)
  for (const x of [11, 33]) b.d(ink, x, h - 4, 4, 4)
}, { layer: -3 }) // prettier-ignore

/** Seven pairs, side by side, the smallest no longer than a bean. */
const slippers = piece(62, 7, ({ d }, w, h) => {
  for (let n = 0; n < 7; n++) {
    const tone = ['#a04a68', '#3f8a8a', '#c57351', '#6b5a8a', '#b3ab70', '#d07a80', '#7d8a63'][n]
    for (const u of [0, 4]) {
      d(ink, n * 9 + u, h - 4, 4, 4)
      d(tone, n * 9 + u, h - 3, 3, 2)
      d('#fff3bb', n * 9 + u, h - 3, 1, 1)
    }
  }
})

/** Wool enough for the other one. */
const wool = piece(40, 28, (b, w, h) => {
  for (const [x, y, r, tone, light] of /** @type {any[]} */ ([[13, 15, 8, '#9f514b', '#c57351'], [26, 16, 7, '#fff3bb', '#ffffff'], [20, 21, 6, '#9f514b', '#c57351']])) {
    b.disk(ink, x, h - y, r + 1, r + 1)
    b.disk(tone, x, h - y, r, r)
    for (const v of [-3, 0, 3]) b.line(light, x - r + 2, h - y + v, x + r - 3, h - y + v - 3, 1)
  }
  round(b, 20, h, 14, (v) => 16 - v * 0.25, sack)
  for (let v = 3; v < 13; v += 3) for (let u = 6; u < 34; u += 4) b.d('#8d6a5a', u + (v % 2) * 2, h - 14 + v, 2, 1)
}) // prettier-ignore

/** Seven small bags on seven hooks, each with a thing drawn on it instead of a name. */
const bags = piece(96, 26, (b) => {
  slab(b, 0, 2, 96, 4, old)
  for (let n = 0; n < 7; n++) {
    const x = 7 + n * 13
    b.d(ink, x, 5, 1, 4)
    b.d(ink, x - 4, 8, 9, 13 - (n % 3))
    b.d([cloth, sack, tin][n % 3][0], x - 3, 9, 7, 11 - (n % 3))
    b.d([cloth, sack, tin][n % 3][1], x - 3, 9, 2, 11 - (n % 3))
    b.d('#fff3bb', x - 1, 12, [3, 1, 3, 2, 1, 3, 2][n], [1, 3, 3, 2, 4, 2, 1][n])
  }
}, { layer: -3 }) // prettier-ignore

const candles = (...list) => list.map(([col, row, on, more]) => at(col, row, taper({ on, ...more })))
const jar = (radius, cord) => jam({ radius, cord })
const moss = (radius) => glow({ look: 'moss', mood: 'calm', radius })
// This moss grows on him and goes where his blanket goes.
const onHim = (radius) => ({ ...moss(radius), him: true })

const drip = [
  at(59, 64, jar(60, 36)),
  candles([49, 67, 'saucer'], [54, 75, 'books']),
  at(53, 72, ladles({ free: true, dy: 20, dx: 10 })),
  at(51, 70, rack({ free: true, dy: 18, dx: 10 })),
  at(68, 70, towels({ free: true, dy: 6, dx: 0 })),
  at(77, 69, mop({ dx: 0 })),
  // The grey mouth on his left is what they all look at.
  at(
    66,
    71,
    onlookers({
      looksAt: { x: -3280 + 51 * 16, y: 644 + 74 * 16 },
      pairs: [
        [-52, -6, 11],
        [-12, 22, 9],
        [34, -20, 10],
        [70, 12, 9],
        [104, -30, 11],
      ],
    }),
  ),
]

const blanket = [
  at(90, 65, jar(80, 52)),
  at(117, 67, jar(60, 20)),
  at(112, 71, campfire({ n: 3 })),
  at(112, 71, stove()),
  at(114, 71, wool({ dx: 6 })),
  at(111, 71, slippers({ dy: 1 })),
  at(84, 69, bags({ free: true, dy: -6, dx: 0 })),
  at(103, 60, needles()),
]

const below = [
  at(2, 92, moss(70)),
  at(25, 89, onHim(60)),
  at(37, 88, onHim(70)),
  at(55, 85, moss(60)),
  at(76, 89, onHim(70)),
  at(88, 88, onHim(70)),
  at(103, 90, onHim(70)),
  at(113, 89, onHim(60)),
]

// His face, for as long as he lies on his back.
const him = [
  at(11, 92, features()),
  at(17, 92, features({ part: 'ear' })),
  at(51, 89, features({ part: 'mitten' })),
  at(11, 92, features({ part: 'nape' })),
]

export const deep = [drip, blanket, below, him]
