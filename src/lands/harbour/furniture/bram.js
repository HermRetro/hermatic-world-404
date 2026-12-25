import { ink } from '../../../art/brush.js'
import { lamp } from '../../kit/parts/lamps/lamp.js'
import { toy } from '../../kit/parts/toy.js'
import { at } from '../../kit/place.js'
import { prompts } from '../../words.js'
import {
  blue,
  books,
  brass,
  chair,
  cup,
  dial,
  hangs,
  iron,
  pale,
  sheet,
  slab,
  stands,
  table,
  wood,
} from './carpentry.js'

// Bram's glass house. He goes by the glass, and has eleven of them, and no two agree.
const R = Math.round
const teal = 0x67e6cf

/** The row of thermometers on its rail. Tapped, the next one thinks better of it. */
const glasses = at(
  169,
  18,
  toy({
    w: 92,
    h: 46,
    free: true,
    layer: -3,
    lasts: 1.6,
    word: prompts.tap,
    does: (it, w) =>
      void w.noise('glass-note', it.x, it.y - 20, { note: 7 - (it.times % 8), volume: 0.7 }),
    paint(b, x, y, u, it) {
      slab(b, x - 45, y - 44, 90, 3, wood)
      for (const v of [-40, 36]) {
        b.d(ink, x + v, y - 96, 3, 53)
        b.d(iron[1], x + v + 1, y - 96, 1, 52)
      }
      for (let n = 0; n < 11; n++) {
        const X = x - 40 + n * 8
        // The friendly one is a little larger.
        const long = n === 6 ? 34 : 28
        const own = 5 + ((n * 7) % 13)
        const moved = it.times % 11 === n && u ? R(5 * Math.sin(u * Math.PI)) : 0
        b.d(ink, X - 2, y - 41, 5, long)
        b.d(pale[2], X - 1, y - 40, 3, long - 3)
        b.d('#7a3344', X, y - 41 + long - 4 - own - moved, 1, own + moved)
        b.d(ink, X - 3, y - 41 + long - 4, 7, 6)
        b.d('#e17c50', X - 2, y - 41 + long - 3, 5, 4)
        b.d('#ffcc87', X - 1, y - 41 + long - 3, 1, 1)
      }
    },
  }),
)

/** A cloud he has caught, on a stand with a lace mat. It looks a little like rain. */
const cloud = stands(
  178,
  21,
  36,
  64,
  (b, w, h) => {
    table(b, w / 2, h, 26, 24)
    b.d(pale[1], w / 2 - 9, h - 24, 18, 3)
    for (let u = 0; u < 18; u += 3) b.d(pale[0], w / 2 - 9 + u, h - 21, 2, 1)
    b.disk(ink, w / 2, h - 40, 14, 15)
    b.disk('#2b5b86', w / 2, h - 40, 13, 14)
    b.disk('#3a7296', w / 2 - 2, h - 42, 9, 9)
    b.d(ink, w / 2 - 5, h - 62, 10, 9)
    b.d('#d48a59', w / 2 - 4, h - 62, 8, 6)
    b.d('#ffcc87', w / 2 - 4, h - 62, 8, 1)
    b.d(ink, w / 2 - 9, h - 26, 18, 2)
  },
  {
    light: { y: -40, radius: 58, power: 0.55, color: teal },
    live({ x, y }, b, w, t) {
      const s = w.reduced ? 0 : Math.sin(t * 0.5)
      const X = R(x + 2 * s)
      const Y = R(y) - 43
      for (const [u, v, r] of [
        [-6, 1, 4],
        [0, -2, 6],
        [6, 1, 4],
      ])
        b.disk('#aebbd0', X + u, Y + v, r, r - 1)
      b.disk('#dfe3da', X - 2, Y - 4, 4, 3)
      b.d('#7e8bb3', X - 8, Y + 4, 16, 1)
      for (let n = 0; n < 4; n++) {
        const k = w.reduced ? n / 4 : (t * 0.6 + n * 0.37) % 1
        b.d('#a5f3ee', X - 6 + n * 4, Y + 6 + R(6 * k), 1, 2)
      }
    },
  },
)

/** The chart: a drum that turns a paper by. It has drawn one straight line since the day the wind went, and small
 * waves again once both letters have come. */
const moved = (it, w) => w.found.has('sent:ada') && w.found.has('sent:bram')
const chart = stands(
  174,
  21,
  64,
  50,
  (b, w, h) => {
    table(b, w / 2, h, 58, 18)
    slab(b, 6, h - 22, w - 12, 4, brass)
    for (const u of [6, w - 11]) slab(b, u, h - 44, 5, 24, brass)
    b.d(ink, 11, h - 43, w - 22, 20)
    b.d('#ead9b4', 11, h - 42, w - 22, 18)
    b.d('#fff3bb', 11, h - 42, w - 22, 2)
    for (let u = 15; u < w - 12; u += 6) b.d('#c9b794', u, h - 42, 1, 18)
    for (let v = 38; v > 25; v -= 5) b.d('#c9b794', 11, h - v, w - 22, 1)
  },
  {
    live(it, b, w, t) {
      const [x, y] = [R(it.x) - 21, R(it.y) - 33]
      const waves = moved(it, w)
      for (let u = 0; u < 34; u++) {
        const v = waves ? R(3 * Math.sin((u + (w.reduced ? 0 : t * 4)) * 0.35)) : 0
        b.d('#7a3344', x + u, y + v, 1, 1)
      }
      const v = waves ? R(3 * Math.sin((34 + (w.reduced ? 0 : t * 4)) * 0.35)) : 0
      b.line(ink, x + 35, y + v, x + 44, y - 12, 1)
      b.d(ink, x + 34, y + v - 1, 3, 3)
    },
  },
)

/** The end walls stop above the doors, so a post stands at each corner and carries them. */
const corner = (b, w, h) => {
  slab(b, w / 2 - 3, 0, 6, h, blue)
  slab(b, w / 2 - 5, h - 4, 10, 4, iron)
}

const house = [
  stands(165, 21, 14, 50, corner, { dx: -4 }),
  stands(181, 21, 14, 50, corner, { dx: 4 }),
  // Where he writes it all down, and what he sits in while it changes.
  stands(
    170,
    21,
    76,
    46,
    (b, w, h) => {
      table(b, 30, h, 50, 22)
      books(b, 9, h - 22, 22)
      b.d(ink, 34, h - 24, 18, 3)
      b.d('#ead9b4', 35, h - 24, 8, 2)
      b.d('#fff3bb', 44, h - 24, 7, 2)
      cup(b, 32, h - 22, 1, blue)
      chair(b, 65, h, 1)
      // A green lamp for the desk.
      b.d(ink, 50, h - 38, 2, 15)
      b.d(ink, 42, h - 42, 15, 6)
      b.d('#2f6f73', 43, h - 41, 13, 4)
      b.d('#63a68e', 43, h - 41, 13, 1)
      b.d('#fff3bb', 45, h - 37, 9, 1)
    },
    { light: { x: 11, y: -32, radius: 62, power: 0.7 } },
  ),
  // It points at the other tower, and a cloth hangs over it, in case anybody asks.
  stands(
    167,
    21,
    44,
    42,
    (b, w, h) => {
      for (const u of [-11, 0, 11]) b.line(ink, 22, h - 22, 22 + u, h, 3)
      for (const u of [-11, 0, 11]) b.line(wood[1], 22, h - 22, 22 + u, h, 1)
      for (let n = 0; n < 34; n++) {
        const [x, y] = [5 + n, h - 32 + R(n * 0.34)]
        const r = n < 6 ? 5 : n < 24 ? 4 : 3
        b.d(ink, x, y - r - 1, 1, 2 * r + 2)
        b.d(brass[1], x, y - r, 1, 2 * r)
        b.d(brass[2], x, y - r, 1, 2)
      }
      for (let u = 0; u < 15; u++) {
        b.d(ink, 15 + u, h - 34 + R(u * 0.34), 1, 15 + (u % 5 < 3 ? 2 : 0))
        b.d(u % 4 ? '#2b5b86' : '#1c3560', 15 + u, h - 33 + R(u * 0.34), 1, 13 + (u % 5 < 3 ? 2 : 0))
        b.d('#6fa9bd', 15 + u, h - 33 + R(u * 0.34), 1, 1)
      }
    },
    { dx: 8 },
  ),
  // The rest of his opinions.
  hangs(
    176,
    17,
    84,
    80,
    (b, w) => {
      for (const u of [8, w - 11]) b.d(ink, u, 0, 3, 43)
      b.d(ink, 0, 43, w, 5)
      b.d(wood[1], 0, 44, w, 3)
      b.d(wood[2], 0, 44, w, 1)
      for (const [x, r, turn] of [
        [11, 8, 0.12],
        [33, 10, 0.62],
        [57, 8, 0.36],
        [75, 6, 0.9],
      ]) {
        b.d(ink, x, 46, 1, 8)
        dial(b, x, 54 + r, r, turn)
      }
    },
    { dx: 4 },
  ),
  hangs(173, 17, 22, 26, (b) => sheet(b, 1, 3, 18, 20, '#fff3bb'), { dx: -4, dy: 4 }),
  // Three tomatoes that ripen by the clock.
  stands(180, 21, 20, 52, (b, w, h) => {
    b.d(ink, 5, h - 11, 11, 11)
    b.d(brass[1], 6, h - 10, 9, 9)
    b.d(brass[2], 5, h - 11, 11, 2)
    b.d(wood[1], 10, 4, 1, h - 14)
    for (let v = 6; v < h - 13; v += 6) {
      const way = v % 12 ? 1 : -1
      b.line('#2f6f73', 10, v + 4, 10 + way * 6, v, 2)
      b.d('#63a68e', 10 + way * 6 - 1, v - 1, 3, 2)
    }
    for (const [x, y, tone] of /** @type {[number, number, string][]} */ ([
      [4, 16, '#e17c50'],
      [14, 25, '#e17c50'],
      [5, 33, '#63a68e'],
    ])) {
      b.disk(ink, x, y, 3)
      b.disk(tone, x, y, 2)
    }
  }),
]

export const bram = [
  glasses,
  cloud,
  chart,
  house,
  at(173, 13, lamp({ look: 'bulb', cord: 14, color: teal, radius: 130 })),
]
