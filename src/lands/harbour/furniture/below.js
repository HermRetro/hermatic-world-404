import { ink } from '../../../art/brush.js'
import { lamp } from '../../kit/parts/lamps/lamp.js'
import { toy } from '../../kit/parts/toy.js'
import { at } from '../../kit/place.js'
import { prompts } from '../../words.js'
import { spreadOut } from '../look/flags.js'
import {
  blue,
  brass,
  chair,
  cup,
  hangs,
  hemp,
  iron,
  pale,
  shelf,
  silk,
  slab,
  stands,
  table,
  wood,
} from './carpentry.js'

// Everything below the wind: the wash house in the Lee, the place where fallen things are sorted, the room of the
// bell, the net mender's corner, and the Bilge, which has nothing and wants nothing.
const R = Math.round

/** Three toes. All of them. They hang dead straight, for this is the Lee. */
const stockings = hangs(
  100,
  51,
  72,
  40,
  (b, w) => {
    for (let u = 0; u < w; u++) b.d(hemp[2], u, 1 + R(4 * Math.sin((u / w) * Math.PI)), 1, 1)
    for (const u of [0, w - 3]) b.d(iron[2], u, 0, 3, 3)
    for (let n = 0; n < 4; n++) {
      const x = 8 + n * 15
      const y = 3 + R(4 * Math.sin((x / w) * Math.PI))
      b.d(ink, x - 1, y, 8, 27)
      b.d(silk[1], x, y + 1, 6, 25)
      b.d(silk[2], x, y + 1, 1, 25)
      for (const v of [4, 9]) b.d('#ead9b4', x, y + v, 6, 2)
      for (const u of [-3, 1, 5]) {
        b.d(ink, x + u - 1, y + 24, 5, 7)
        b.d(silk[1], x + u, y + 25, 3, 5)
        b.d(silk[2], x + u, y + 25, 1, 4)
      }
      b.d('#ffcc87', x + 2, y - 2, 2, 4)
    }
  },
  { era: 'now' },
)

const wash = [
  stockings,
  stands(
    101,
    55,
    40,
    26,
    (b, w, h) => {
      // The tub, and the board that sings.
      slab(b, 4, h - 14, 30, 14, wood)
      for (const v of [11, 4]) b.d(iron[1], 3, h - v, 32, 2)
      for (let u = 8; u < 33; u += 6) b.d(wood[0], u, h - 14, 1, 14)
      b.line(ink, 25, h - 14, 31, h - 25, 6)
      b.line(pale[1], 26, h - 13, 32, h - 24, 4)
      for (const [x, r] of [
        [9, 3],
        [14, 4],
        [20, 3],
      ]) {
        b.disk('#b9d3cf', x, h - 15, r)
        b.disk('#fff3bb', x - 1, h - 16, r - 1)
      }
    },
    { dx: 2 },
  ),
  // The copper it is boiled in.
  stands(
    85,
    55,
    34,
    34,
    (b, w, h) => {
      slab(b, 4, h - 12, 26, 12, iron)
      b.d('#c5553f', 11, h - 9, 12, 7)
      b.d('#ffb45c', 13, h - 6, 8, 4)
      b.disk(ink, 17, h - 18, 14, 9)
      b.disk(brass[1], 17, h - 18, 13, 8)
      b.disk(brass[2], 12, h - 20, 4, 4)
      b.d(ink, 2, h - 28, 30, 5)
      b.d(brass[1], 3, h - 27, 28, 3)
      b.d('#dfe3da', 5, h - 27, 24, 2)
      b.line(wood[2], 22, h - 27, 28, h - 34, 2)
    },
    {
      light: { y: -6, radius: 60, power: 0.7 },
      live({ x, y }, b, w, t) {
        for (let n = 0; n < 4; n++) {
          const k = w.reduced ? n / 4 : (t * 0.28 + n / 4) % 1
          const wide = 3 + R(5 * k)
          b.d('#cfd6e044', x - 8 + n * 4 + R(3 * Math.sin(k * 5 + n)), y - 32 - R(34 * k), wide, 3)
        }
      },
    },
  ),
]

/** Racks and heaps of the Pocket. What fell off somebody up there is here, and in order. */
function shoe(b, x, y, way, tone, lit) {
  b.d(ink, x - 5, y - 4, 11, 4)
  b.d(ink, x + (way > 0 ? -5 : 1), y - 8, 5, 6)
  b.d(tone, x - 4, y - 3, 9, 2)
  b.d(tone, x + (way > 0 ? -4 : 2), y - 7, 3, 5)
  b.d(lit, x + (way > 0 ? -4 : 2), y - 7, 3, 1)
}
const leathers = [
  [wood[0], wood[2]],
  [blue[1], blue[2]],
  [silk[1], silk[2]],
  ['#5d6787', '#aebbd0'],
]
const rack = (way) => (b, w, h) => {
  for (const u of [1, w - 4]) slab(b, u, 1, 3, h - 1, wood)
  for (let n = 0; n < 3; n++) {
    const y = h - 2 - n * 14
    slab(b, 3, y - 2, w - 6, 2, wood)
    for (let u = 0; u < 3; u++) {
      // One left boot has never been claimed on either side.
      if (way > 0 && n === 2 && u === 1) continue
      const [tone, lit] = leathers[(u * 2 + n + (way > 0 ? 1 : 0)) % 4]
      shoe(b, 11 + u * 13, y - 2, way, tone, lit)
    }
  }
}

/** A hat seen from the side: a brim that curls up a little, a round crown, a band. */
function hat(b, x, y, wide, tall, tone, lit, band) {
  const half = R(wide / 2)
  const crown = R(half * 0.62)
  b.disk(ink, x, y - 2, half + 1, 3)
  for (let v = 0; v <= tall; v++) {
    const c = v > tall - 4 ? crown - (v - tall + 4) : crown
    b.d(ink, x - c - 1, y - 2 - v, 2 * c + 2, 1)
  }
  for (let v = 0; v < tall; v++) {
    const c = v > tall - 4 ? crown - (v - tall + 4) - 1 : crown
    b.d(tone, x - c, y - 2 - v, 2 * c, 1)
    b.d(lit, x - c, y - 2 - v, 2, 1)
  }
  b.d(lit, x - crown + 3, y - 1 - tall, 2 * crown - 6, 1)
  b.d(band, x - crown, y - 7, 2 * crown, 3)
  b.disk(tone, x, y - 2, half, 2)
  b.d(lit, x - half + 1, y - 3, half, 1)
}

const pocket = [
  // Hats by size: the largest carry the smallest.
  stands(
    88,
    72,
    70,
    44,
    (b, w, h) => {
      const tones = [
        ['#4a5478', '#8d93ab', silk[1]],
        [hemp[1], hemp[2], '#2f7f97'],
        ['#5c3850', '#8a5a62', '#ead9b4'],
        ['#2f6f73', '#63a68e', silk[2]],
        ['#8d93ab', '#dfe3da', '#33406b'],
      ]
      const heap = [
        [15, 0, 28, 15],
        [54, 0, 24, 12],
        [35, 0, 28, 14],
        [23, 14, 24, 13],
        [45, 13, 22, 12],
        [34, 26, 18, 10],
      ]
      for (const [n, [x, up, wide, tall]] of heap.entries()) {
        const [tone, lit, band] = tones[n % tones.length]
        hat(b, x, h - 1 - up, wide, tall, tone, lit, band)
      }
    },
    { dx: 8 },
  ),
  stands(93, 72, 46, 46, rack(-1), { dx: -8 }),
  stands(96, 72, 46, 46, rack(1), { dx: -6 }),
  // Umbrellas that have lost their cloth, in the barrel that lost its bottom.
  stands(
    98,
    72,
    28,
    44,
    (b, w, h) => {
      for (const [x, X] of [
        [8, 3],
        [12, 11],
        [16, 19],
        [19, 25],
      ]) {
        b.line(ink, x, h - 14, X, 6, 2)
        b.line(iron[2], x, h - 14, X, 6, 1)
        for (const u of [-5, 5]) b.line('#8794b8', X, 7, X + u, 14, 1)
        b.d(brass[2], X - 1, 3, 2, 4)
      }
      slab(b, 5, h - 18, 18, 18, wood)
      for (const v of [15, 5]) b.d(iron[1], 4, h - v, 20, 2)
    },
    { dx: 8 },
  ),
  // And what nobody could sort goes under WHERE.
  stands(101, 72, 40, 50, (b, w, h) => {
    b.d(ink, 27, 2, 2, h - 6)
    b.d(wood[2], 27, 2, 1, h - 8)
    spreadOut(b, 'where', 0, 2, 1)
    b.disk(ink, 20, h - 3, 18, 9)
    b.disk('#33406b', 20, h - 2, 17, 8)
    b.d('#6b7ba6', 8, h - 9, 14, 1)
    slab(b, 5, h - 14, 9, 7, brass)
    b.disk(ink, 24, h - 12, 5)
    b.disk('#ead9b4', 24, h - 12, 4)
    b.d(ink, 24, h - 15, 1, 4)
    slab(b, 31, h - 11, 3, 9, pale)
    b.line(silk[1], 14, h - 6, 24, h - 4, 2)
  }),
]

/** The room of the bell: the keeper's coat has kept its shape. */
const bell = [
  hangs(
    132,
    63,
    24,
    36,
    (b, w, h) => {
      b.d(ink, 2, 1, 20, 3)
      b.d(wood[2], 2, 1, 20, 1)
      b.d(ink, 5, 4, 15, 28)
      b.d('#2f6f73', 6, 5, 13, 26)
      b.d('#63a68e', 6, 5, 2, 24)
      b.d(ink, 12, 8, 1, 22)
      for (const v of [11, 17, 23]) b.d(brass[2], 14, v, 2, 2)
      b.d(ink, 3, 6, 3, 18)
      b.d(ink, 19, 6, 3, 18)
    },
    { dy: 6 },
  ),
  stands(
    133,
    65,
    22,
    20,
    (b, w, h) => {
      table(b, 11, h, 16, 11)
      cup(b, 11, h - 11, 1, blue)
    },
    { dx: 4 },
  ),
]

/** She has been mending the hole for years, and is very good at it by now. */
const mender = [
  stands(133, 71, 46, 26, (b, w, h) => {
    slab(b, 25, h - 10, 14, 3, wood)
    for (const u of [26, 36]) slab(b, u, h - 7, 2, 7, wood)
    b.disk(ink, 9, h - 7, 7)
    b.disk(hemp[1], 9, h - 7, 6)
    for (let v = -4; v < 5; v += 3) b.d(hemp[2], 5, h - 7 + v, 8, 1)
    for (let u = 0; u < 26; u++) {
      const v = R(5 * Math.sin((u / 26) * Math.PI))
      b.d(hemp[1], 12 + u, h - 13 + v, 1, 1)
      if (u % 4 === 0) b.d(hemp[1], 12 + u, h - 13 + v, 1, 8)
    }
    b.line(pale[2], 30, h - 14, 38, h - 11, 1)
  }),
  at(130, 71, lamp({ look: 'storm', radius: 76 })),
]

/** Nothing. A chair, a lamp, and a shelf with one book, which is glued shut. */
const bilge = [
  stands(177, 55, 20, 32, (b, w, h) => chair(b, 10, h, 1, wood), { dx: -8 }),
  at(
    182,
    54,
    toy({
      id: 'glued-book',
      w: 34,
      h: 26,
      free: true,
      layer: -3,
      word: prompts.open,
      lasts: 0.9,
      does: (it, w) => void w.noise('creak', it.x, it.y),
      paint(b, x, y, u) {
        shelf(b, x - 16, y - 12, 32)
        const tug = u ? R(Math.sin(u * 16)) : 0
        b.d(ink, x - 6 + tug, y - 25, 7, 13)
        b.d(silk[0], x - 5 + tug, y - 24, 5, 12)
        b.d(silk[2], x - 5 + tug, y - 24, 1, 12)
        b.d('#ead9b4', x - 4 + tug, y - 20, 3, 2)
        b.d('#cfc6b4', x - 1, y - 12, 2, 4)
      },
    }),
  ),
]

export const below = [wash, pocket, bell, mender, bilge]
