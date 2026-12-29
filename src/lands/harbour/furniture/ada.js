import { ink } from '../../../art/brush.js'
import { toy } from '../../kit/parts/toy.js'
import { at } from '../../kit/place.js'
import { prompts } from '../../words.js'
import { lamp } from '../../kit/parts/lamps/lamp.js'
import {
  books,
  brass,
  chair,
  cup,
  hangs,
  iron,
  jar,
  pale,
  sheet,
  shelf,
  silk,
  slab,
  smoke,
  stands,
  stove,
  table,
  wood,
} from './carpentry.js'

// Ada's tower. She goes by her finger, so there is no glass in here that has a say: the only one hangs with its face
// to the wall. She keeps the rain, though, a jar for every one she has called.
const R = Math.round

/** One stove, two chairs that face each other, and two cups. Nobody has drunk from the right one for long. */
const kitchen = [
  stands(
    95,
    17,
    40,
    80,
    (b, w, h) => {
      stove(b, 20, h, 50)
      b.d(ink, 9, h - 38, 15, 10)
      b.d(brass[1], 10, h - 37, 13, 8)
      b.d(brass[2], 11, h - 37, 6, 1)
      b.d(ink, 6, h - 36, 4, 3)
      b.d(ink, 11, h - 43, 11, 1)
      for (const u of [11, 21]) b.d(ink, u, h - 43, 1, 6)
    },
    {
      dx: 6,
      light: { y: -16, radius: 74, power: 0.8 },
      live({ x, y }, b, w, t) {
        // Steam that never gets very far.
        for (let n = 0; n < 3; n++) {
          const k = w.reduced ? n / 3 : (t * 0.35 + n / 3) % 1
          b.d('#cfd6e066', x - 14 - R(4 * k), y - 38 - R(18 * k), 2 + R(2 * k), 2)
        }
      },
    },
  ),
  stands(89, 17, 92, 32, (b, w, h) => {
    b.d(silk[0], 8, h - 2, w - 16, 2)
    b.d(silk[2], 8, h - 2, w - 16, 1)
    chair(b, 16, h, -1)
    chair(b, w - 16, h, 1)
    table(b, w / 2, h, 38, 21)
    cup(b, w / 2 - 11, h - 21, -1)
    cup(b, w / 2 + 11, h - 21, 1, ['#5d6787', '#8d93ab', '#a9a7a6'])
    // The pot stands nearer to hers.
    slab(b, w / 2 - 5, h - 28, 8, 7, silk)
    b.d(ink, w / 2 - 2, h - 31, 3, 2)
  }),
  // The glass that somebody gave her.
  hangs(
    95,
    14,
    22,
    26,
    (b, w) => {
      b.d(ink, w / 2 - 1, 0, 1, 6)
      b.disk(ink, w / 2, 14, 10)
      b.disk(wood[0], w / 2, 14, 9)
      b.disk(wood[1], w / 2 - 1, 13, 7)
      for (const v of [9, 13, 17]) b.d(wood[0], w / 2 - 6, v, 12, 1)
      b.d(brass[2], w / 2 - 1, 7, 2, 2)
    },
    { dx: -10 },
  ),
  hangs(
    86,
    14,
    26,
    30,
    (b, w, h) => {
      // An apron and a sou'wester by the door.
      b.d(ink, 2, 1, w - 4, 3)
      b.d(wood[2], 2, 1, w - 4, 1)
      b.d(ink, 3, 5, 9, 18)
      b.d(pale[1], 4, 5, 7, 17)
      b.d(pale[0], 9, 6, 2, 16)
      b.disk(ink, 19, 9, 6, 4)
      b.disk('#d9a441', 19, 8, 5, 3)
      b.d(ink, 13, 10, 13, 3)
      b.d('#ffcc87', 14, 10, 11, 1)
    },
    { dx: 8, dy: 6 },
  ),
]

/** Up under the roof: a narrow bed, a stool with a book, the jars. */
const bedroom = [
  stands(88, 11, 50, 34, (b, w, h) => {
    slab(b, 2, h - 32, 3, 32, wood)
    slab(b, w - 5, h - 22, 3, 22, wood)
    slab(b, 4, h - 12, w - 8, 5, wood)
    b.d(ink, 5, h - 19, w - 10, 7)
    b.d(pale[1], 6, h - 18, 11, 6)
    b.d(pale[2], 6, h - 18, 11, 1)
    for (let u = 17; u < w - 6; u++) {
      const tone = [silk[1], pale[1], '#2f7f97', silk[2]][R(u / 5) % 4]
      b.d(tone, u, h - 19 - (u % 9 < 5 ? 1 : 0), 1, 8)
    }
    b.d('#11172f55', 17, h - 13, w - 23, 2)
    for (const u of [2, w - 5]) b.disk(brass[2], u + 1, h - (u < 9 ? 34 : 24), 2)
  }),
  stands(
    91,
    11,
    18,
    22,
    (b, w, h) => {
      table(b, w / 2, h, 16, 12)
      books(b, 3, h - 12, 9)
    },
    { dx: -10 },
  ),
  at(92, 11, lamp({ look: 'candle', dx: -11, dy: -12, radius: 84 })),
]

/** Fourteen jars on three boards. The gap is Tuesday. A finger along them and each has a tone of its own. */
const [across, gap] = [5, 7]
const jars = at(
  95,
  11,
  toy({
    w: 66,
    h: 74,
    free: true,
    layer: -3,
    reach: 10,
    lasts: 1.4,
    word: prompts.tap,
    does: (it, w) => void w.noise('glass-note', it.x, it.y - 30, { note: (it.times * 3) % 8 }),
    paint(b, x, y, u, it) {
      const tapped = (it.times * 3) % (3 * across - 1)
      const last = tapped < gap ? tapped : tapped + 1
      for (let row = 0; row < 3; row++) {
        const v = y - 8 - row * 21
        shelf(b, x - 33, v, 66)
        for (let n = 0; n < across; n++) {
          const own = row * across + n
          if (own === gap) continue
          const sounds = u && own === last
          jar(
            b,
            x - 24 + n * 12,
            v - (sounds ? 1 : 0),
            12,
            0.25 + ((own * 7) % 10) / 14,
            sounds ? '#a5f3ee' : own % 5 ? '#2f7f97' : '#2b5b86',
          )
        }
      }
    },
  }),
)

/** Outside: the butt under the gutter, and the paper she writes the day on. */
const outside = [
  hangs(
    96,
    3,
    20,
    32,
    (b, w, h) => {
      slab(b, 4, 5, 12, h - 5, pale)
      for (let v = 10; v < h; v += 6) b.d('#5d6787', 4, v, 12, 1)
      slab(b, 2, 2, 16, 4, pale)
      b.d(ink, 6, 1, 8, 1)
    },
    { dy: 8, live: (it, b, w, t) => smoke(b, w, t, R(it.x) - 2, R(it.y) - 32) },
  ),
  stands(
    81,
    17,
    24,
    22,
    (b, w, h) => {
      slab(b, 3, h - 20, 18, 20, wood)
      for (const v of [16, 6]) b.d(iron[0], 2, h - v, 20, 2)
      b.d('#6fa9bd', 4, h - 20, 16, 2)
      b.d('#dfe3da', 6, h - 20, 5, 1)
    },
    { dx: 6 },
  ),
  hangs(92, 14, 16, 18, (b) => sheet(b, 1, 2, 13, 15), { dx: 4 }),
]

export const ada = [
  kitchen,
  bedroom,
  jars,
  outside,
  at(93, 13, lamp({ look: 'paper', cord: 6, dx: 4, free: true, dy: -16 })),
]
