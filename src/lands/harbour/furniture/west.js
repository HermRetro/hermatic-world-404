import { ink } from '../../../art/brush.js'
import { lamp } from '../../kit/parts/lamps/lamp.js'
import { label } from '../../kit/parts/notes/label.js'
import { toy } from '../../kit/parts/toy.js'
import { at } from '../../kit/place.js'
import { prompts } from '../../words.js'
import { labels, prints, signs } from '../texts.js'
import {
  blue,
  brass,
  cup,
  dial,
  hangs,
  hemp,
  iron,
  jar,
  pale,
  silk,
  slab,
  smoke,
  stands,
  table,
  wood,
} from './carpentry.js'

// The western end: where somebody went on building until there was nothing left to build on, the Row, the Rope Walk
// and the room where one waits for a balloon.
const R = Math.round

/** Whoever builds the scaffolding has only gone to lunch. */
const end = [
  at(22, 32, lamp({ look: 'storm', radius: 74 })),
  stands(4, 39, 46, 30, (b, w, h) => {
    // A sawhorse with a plank half sawn through, and his tin of nails.
    for (const u of [9, 31]) {
      b.line(ink, u, h - 16, u - 5, h, 3)
      b.line(ink, u, h - 16, u + 5, h, 3)
      b.line(wood[1], u, h - 16, u - 5, h, 1)
      b.line(wood[1], u, h - 16, u + 5, h, 1)
    }
    slab(b, 2, h - 19, 41, 3, wood)
    b.d(ink, 24, h - 19, 1, 3)
    for (let n = 0; n < 12; n++) b.d(iron[2], 17 + n, h - 27 + R(n * 0.6), 1, 3 + R(n / 5))
    slab(b, 12, h - 29, 5, 6, wood)
    slab(b, 34, h - 24, 7, 5, blue)
  }),
  // What is left of the wood.
  stands(
    31,
    36,
    40,
    14,
    (b, w, h) => {
      for (const [n, long] of [36, 34, 28].entries()) slab(b, 2 + n * 2, h - 4 - n * 5, long, 3, wood)
    },
    { dx: 4 },
  ),
]

/** Under the roof of the Row it is always supper. */
const row = [
  // Two stovepipes for thirty households.
  hangs(
    50,
    21,
    34,
    30,
    (b, w, h) => {
      for (const [x, top, lean] of [
        [6, 8, 1],
        [24, 3, -1],
      ]) {
        b.line(ink, x, h, x + lean, top + 4, 6)
        b.line(iron[1], x + 1, h, x + lean + 1, top + 4, 4)
        b.line(iron[2], x + 1, h, x + lean + 1, top + 4, 1)
        b.d(ink, x - 2 + lean, top, 11, 5)
        b.d(iron[2], x - 1 + lean, top + 1, 9, 2)
      }
    },
    {
      dy: 6,
      live: (it, b, w, t) => smoke(b, w, t, R(it.x) + 9, R(it.y) - 28, 4),
    },
  ),
  stands(
    50,
    36,
    30,
    34,
    (b, w, h) => {
      // Three poles, a pot, embers: what they put in is their own affair.
      b.line(ink, 15, 2, 4, h, 2)
      b.line(ink, 15, 2, 26, h, 2)
      b.line(wood[1], 15, 2, 4, h, 1)
      b.line(wood[1], 15, 2, 26, h, 1)
      b.d(ink, 15, 3, 1, 12)
      b.disk(ink, 15, h - 13, 8, 7)
      b.disk(iron[1], 15, h - 13, 7, 6)
      b.d(iron[2], 8, h - 18, 14, 1)
      b.d(ink, 7, h - 20, 17, 2)
      for (let u = 9; u < 22; u += 3) b.d(u % 2 ? '#ff9a51' : '#c5553f', u, h - 3, 3, 3)
    },
    {
      dx: -8,
      light: { y: -6, radius: 56, power: 0.7 },
      live({ x, y }, b, w, t) {
        for (let n = 0; n < 2; n++) {
          const k = w.reduced ? n / 2 : (t * 0.4 + n / 2) % 1
          b.d('#cfd6e055', x + 2 + R(2 * Math.sin(k * 6)), y - 24 - R(16 * k), 3, 2)
        }
      },
    },
  ),
  stands(
    52,
    36,
    28,
    14,
    (b, w, h) => {
      table(b, 14, h, 24, 9)
      for (const u of [6, 12, 18]) {
        b.d(pale[2], u, h - 13, 3, 4)
        b.d(silk[1], u, h - 10, 3, 1)
      }
    },
    { dx: -4 },
  ),
  // A line between two posts with everything a puffin wears: scarves, and one sock.
  hangs(
    50,
    28,
    112,
    20,
    (b, w) => {
      for (let u = 0; u < w; u++) b.d(hemp[2], u, 1 + R(5 * Math.sin((u / w) * Math.PI)), 1, 1)
      for (const [x, tall, tone, stripe] of /** @type {[number, number, string, string][]} */ ([
        [14, 11, silk[1], silk[2]],
        [28, 9, silk[1], silk[2]],
        [44, 11, blue[1], '#ead9b4'],
        [62, 7, '#ead9b4', silk[1]],
        [78, 11, silk[1], silk[2]],
        [94, 10, silk[1], silk[2]],
      ])) {
        const y = 2 + R(5 * Math.sin((x / w) * Math.PI))
        b.d(ink, x - 1, y - 1, 8, tall + 2)
        b.d(tone, x, y, 6, tall)
        b.d(stripe, x, y + 2, 6, 1)
        b.d(stripe, x, y + tall - 3, 6, 1)
        b.d('#ffcc87', x + 2, y - 2, 1, 2)
      }
    },
    { dy: -8 },
  ),
  at(55, 27, lamp({ look: 'paper', cord: 8, free: true, dy: -16 })),
  at(52, 34, lamp({ look: 'paper', cord: 4, radius: 60, free: true, dy: -16 })),
  at(47, 36, label({ text: prints.missing, look: 'card', dx: -10, up: 17 })),
  // What they keep on the shelf: every teapot that ever fell over the edge, by size.
  stands(73, 26, 108, 34, (b, w, h) => {
    slab(b, 2, h - 10, 104, 3, wood)
    for (const u of [6, 52, 98]) slab(b, u, h - 7, 3, 7, wood)
    let x = 7
    for (let n = 0; n < 5; n++) {
      const r = 3 + n * 2
      const y = h - 11 - R(r * 0.8)
      const tone = [silk, blue, pale][n % 3]
      x += r + 2
      b.disk(ink, x, y, r + 1, R(r * 0.8) + 1)
      b.disk(tone[1], x, y, r, R(r * 0.8))
      b.d(tone[2], x - R(r / 2), y - R(r * 0.6), r, 1)
      b.d(ink, x + r, y - R(r * 0.7), 3, 2)
      b.d(ink, x + r + 2, y - r, 2, R(r * 0.5) + 2)
      b.d(ink, x - r - 2, y - R(r / 3), 2, R(r * 0.8))
      b.d(ink, x - 1, y - R(r * 0.8) - 3, 3, 3)
      x += r + 4
    }
  }),
]

/** The Rope Walk: what a rope is made of, and what it can become. */
const ropewalk = [
  // Combed hemp hangs under the roof like the beards of old men.
  hangs(
    31,
    48,
    58,
    50,
    (b, w) => {
      for (const u of [8, w - 11]) b.d(ink, u, 0, 3, 26)
      slab(b, 1, 25, w - 2, 3, wood)
      for (let n = 0; n < 4; n++) {
        const x = 5 + n * 13
        for (let u = 0; u < 9; u++) {
          const tall = 15 + R(4 * Math.sin(u * 1.7 + n))
          b.d([hemp[1], hemp[2], '#ead9b4', hemp[1]][(u + n) % 4], x + u, 29, 1, tall)
        }
        b.d(ink, x, 31, 9, 2)
        b.d(silk[1], x, 31, 9, 1)
      }
    },
    { dx: 8 },
  ),
  stands(17, 55, 46, 30, (b, w, h) => {
    for (const [x, y] of [
      [2, h - 13],
      [24, h - 13],
      [13, h - 27],
    ]) {
      slab(b, x, y, 20, 13, hemp)
      b.d(ink, x + 6, y, 1, 13)
      b.d(ink, x + 13, y, 1, 13)
      for (let n = 0; n < 5; n++) b.d('#ead9b4', x + R(b.rnd() * 18), y - 1 + R(b.rnd() * 10), 3, 1)
    }
  }),
  // Tar, kept warm.
  stands(
    33,
    55,
    34,
    34,
    (b, w, h) => {
      for (const u of [6, 27]) b.line(ink, 17, h - 14, u, h, 3)
      b.disk(ink, 17, h - 17, 14, 11)
      b.disk('#4b5a86', 17, h - 17, 13, 10)
      b.disk(iron[0], 19, h - 14, 9, 6)
      b.d(ink, 3, h - 29, 29, 9)
      b.d('#1a1526', 4, h - 28, 27, 5)
      b.d('#5a3745', 6, h - 28, 12, 1)
      b.d(iron[2], 3, h - 24, 28, 1)
      b.d(iron[2], 3, h - 28, 28, 1)
      b.line(ink, 24, h - 26, 32, h - 34, 2)
      for (let u = 10; u < 25; u += 3) b.d(u % 2 ? '#ffb45c' : '#c5553f', u, h - 4, 3, 4)
    },
    {
      light: { y: -6, radius: 64, power: 0.75 },
      live({ x, y }, b, w, t) {
        const k = w.reduced ? 0 : (t * 0.6) % 1
        if (k < 0.7) b.disk('#33243f', x - 4, y - 27, R(1 + 3 * k), 1)
      },
    },
  ),
  // The board of knots. The last peg holds one that nobody has got open again.
  hangs(
    35,
    51,
    44,
    40,
    (b, w, h) => {
      slab(b, 1, 2, w - 2, h - 4, pale)
      for (const [n, x] of [6, 16, 26, 36].entries())
        for (const v of [9, 24]) {
          b.d(brass[1], x - 1, v - 3, 3, 2)
          b.d(hemp[1], x, v - 1, 1, 11)
          if (v > 20 && n === 3) {
            b.disk(ink, x, v + 5, 5)
            b.disk(hemp[1], x, v + 5, 4)
            for (const u of [-3, 0, 3]) b.d(hemp[2], x + u, v + 2 + (u === 0 ? 1 : 3), 2, 3)
            continue
          }
          const r = 2 + ((n + (v > 20 ? 1 : 0)) % 3)
          b.disk(hemp[0], x, v + 4, r + 1)
          b.disk(hemp[2], x, v + 4, r)
          b.d(hemp[0], x, v + 3, 1, 3)
        }
    },
    { dy: -4 },
  ),
  // Reels, a hackle with its nails up, a mug with a ring under it.
  stands(
    39,
    55,
    46,
    36,
    (b, w, h) => {
      table(b, 23, h, 42, 16)
      for (const [x, tone] of /** @type {[number, string][]} */ ([
        [9, hemp[1]],
        [21, silk[1]],
      ])) {
        slab(b, x - 5, h - 19, 10, 2, wood)
        slab(b, x - 5, h - 31, 10, 2, wood)
        b.d(ink, x - 4, h - 29, 8, 10)
        b.d(tone, x - 3, h - 29, 6, 10)
        for (let v = 0; v < 10; v += 2) b.d('#ffcc87', x - 3, h - 29 + v, 6, 1)
      }
      for (let u = 0; u < 7; u++) b.d(iron[2], 29 + u, h - 21 - (u % 2 ? 2 : 4), 1, 5)
      cup(b, 40, h - 16, -1, blue)
    },
    { dx: -6 },
  ),
]

/** Arrivals. Nothing leaves here by the clock, so the clock has done without hands. */
const trunk = (text, tones, id) =>
  toy({
    id,
    w: 24,
    reach: 6,
    h: 24,
    layer: -2,
    word: prompts.knock,
    lasts: 1.6,
    does: (it, w) => void w.noise('knock', it.x, it.y),
    lives(it, w) {
      // And something inside knocks back.
      const u = w.time - it.at
      if (u > 0.8 && it.answered !== it.times) {
        it.answered = it.times
        w.noise('knock', it.x, it.y, { note: -3, volume: 0.6 })
      }
    },
    paint(b, x, y, u) {
      const hop = u > 0.5 && u < 0.62 ? 1 : 0
      slab(b, x - 14, y - 19 - hop, 28, 19, tones)
      b.d(ink, x - 14, y - 13 - hop, 28, 1)
      for (const v of [-10, 7]) {
        b.d(ink, x + v - 1, y - 19 - hop, 5, 19)
        b.d(hemp[1], x + v, y - 19 - hop, 3, 19)
        b.d(brass[2], x + v, y - 14 - hop, 3, 3)
      }
      b.d(ink, x - 4, y - 21 - hop, 9, 2)
      b.d(pale[2], x - 4, y - 10 - hop, 8, 6)
      b.d(silk[1], x - 2, y - 8 - hop, 4, 1)
    },
  })

const waiting = [
  at(47, 55, trunk(labels.firstTrunk, silk, 'trunk-1')),
  at(50, 55, trunk(labels.secondTrunk, blue, 'trunk-2')),
  stands(
    55,
    55,
    40,
    28,
    (b, w, h) => {
      for (const u of [4, 33]) slab(b, u, h - 26, 3, 26, iron)
      for (const v of [25, 20, 11]) slab(b, 2, h - v, 36, 3, wood)
      // Somebody's umbrella. Somebody will be back for it.
      b.line(ink, 28, h - 13, 36, h - 1, 3)
      b.line(silk[1], 28, h - 13, 36, h - 1, 1)
    },
    { dx: 4 },
  ),
  hangs(
    54,
    55,
    26,
    114,
    (b, w, h) => {
      slab(b, 11, h - 94, 4, 94, iron)
      slab(b, 6, h - 4, 14, 4, iron)
      dial(b, 13, h - 100, 11, null)
    },
    {
      // Its pendulum has not been told.
      live({ x, y }, b, w, t) {
        const s = w.reduced ? 0 : R(4 * Math.sin(t * 2.2))
        b.line(brass[1], x, y - 88, x + s, y - 74, 1)
        b.disk(ink, x + s, y - 73, 3)
        b.disk(brass[2], x + s, y - 73, 2)
      },
    },
  ),
  at(51, 55, label({ text: signs.waitingRoom, look: 'card', dx: -4, up: 64 })),
  // Under the ledge on the other side: parcels for people who have moved.
  stands(78, 55, 42, 30, (b, w, h) => {
    slab(b, 3, h - 17, 20, 17, hemp)
    slab(b, 24, h - 11, 15, 11, pale)
    slab(b, 7, h - 27, 13, 9, silk)
    for (const [x, y, u, v] of [
      [3, h - 9, 20, 1],
      [12, h - 17, 1, 17],
      [31, h - 11, 1, 11],
      [13, h - 27, 1, 9],
    ])
      b.d('#ead9b4', x, y, u, v)
    b.d(silk[1], 31, h - 6, 1, 6)
  }),
  // And a jar with whatever that is, for the one who mends the boards.
  stands(80, 55, 12, 16, (b, w, h) => jar(b, 6, h, 13, 0.6, '#63a68e')),
]

export const west = [end, row, ropewalk, waiting]
