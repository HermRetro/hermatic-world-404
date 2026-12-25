import { ink } from '../../../art/brush.js'
import { emit } from '../../../lighting/lights.js'
import { still } from '../../kit/paint/decor.js'
import { flame } from '../../kit/parts/fire/flames.js'

const amber = 0xff9a51
const R = Math.round

/** A stump of candle on whatever is at hand, `tall` pixels of it, with its foot at (x, y). */
function stump({ d }, x, y, tall) {
  d(ink, x - 3, y - tall - 1, 7, tall + 1)
  d('#e3b98f', x - 2, y - tall, 5, tall)
  d('#fff3bb', x - 2, y - tall, 2, tall)
  d('#fff9df', x - 2, y - tall, 5, 1)
  // It has run down on the side the draught comes from.
  d('#fff3bb', x - 3, y - tall + 2, 1, Math.min(4, tall - 2))
  d(ink, x, y - tall - 2, 1, 2)
}

/** What a candle stands in down here. `from` is how high its foot is, `at` where the candles are, and how tall. */
const holders = {
  saucer: {
    w: 26, h: 8, from: 3, at: [[0, 8]],
    paint({ d }, x, y) {
      d(ink, x - 12, y - 5, 24, 3)
      d('#dfeee0', x - 11, y - 4, 22, 1)
      d('#c98b7c', x - 11, y - 3, 22, 1)
      d(ink, x - 8, y - 2, 16, 2)
      d('#8d6f74', x - 7, y - 2, 14, 1)
      // It was put together again, with one piece too few.
      d(ink, x + 7, y - 4, 2, 2)
    },
  },
  lid: {
    w: 18, h: 6, from: 2, at: [[0, 6]],
    paint({ d }, x, y) {
      d(ink, x - 8, y - 5, 16, 5)
      d('#a04a68', x - 7, y - 4, 14, 3)
      for (let u = -6; u < 7; u += 2) d('#d07a80', x + u, y - 4, 1, 3)
      d('#ffcc87', x - 7, y - 4, 14, 1)
    },
  },
  thimble: {
    w: 14, h: 12, from: 8, at: [[0, 5]],
    paint({ d }, x, y) {
      for (let v = 0; v < 10; v++) {
        const half = 3 + R(v * 0.25)
        d(ink, x - half - 1, y - 10 + v, 2 * half + 2)
        d('#8a7f9e', x - half, y - 10 + v, 2 * half)
        d('#c9b3c0', x - half, y - 10 + v, 2)
        if (v % 2 && v > 1 && v < 7) for (let u = -half + 1 + (v % 4 > 1 ? 1 : 0); u < half; u += 2) d('#554766', x + u, y - 10 + v)
      }
      d('#ffcc87', x - 5, y - 2, 11, 1)
    },
  },
  bottle: {
    w: 16, h: 26, from: 19, at: [[0, 6]],
    paint({ d }, x, y) {
      for (let v = 0; v < 21; v++) {
        const half = v < 8 ? 2 : Math.min(6, v - 5)
        d(ink, x - half - 1, y - 21 + v, 2 * half + 2)
        d('#3d5a4e', x - half, y - 21 + v, 2 * half)
        d('#6f8f72', x - half, y - 21 + v, 1)
      }
      d('#e3b98f', x - 5, y - 9, 9, 5)
      d(ink, x - 6, y - 1, 12, 1)
      // Many evenings have run down it.
      for (const [u, v, long] of [[-3, 19, 7], [0, 19, 4], [2, 18, 10], [-1, 17, 9]]) d(u < 0 ? '#fff3bb' : '#e3b98f', x + u, y - v, 2, long)
    },
  },
  cup: {
    w: 22, h: 12, from: 7, at: [[-2, 6]],
    paint({ d }, x, y) {
      for (let v = 0; v < 10; v++) {
        const half = 7 - R(v * 0.3)
        d(ink, x - 2 - half, y - 10 + v, 2 * half + 1)
        d('#c98b7c', x - 1 - half, y - 10 + v, 2 * half - 1)
        d('#fff3bb', x - 1 - half, y - 10 + v, 3)
      }
      d('#7fb6bd', x - 8, y - 6, 12, 1)
      // The handle has been gone for years; its two stumps are still there.
      d(ink, x + 5, y - 8, 3, 2)
      d(ink, x + 4, y - 4, 2, 2)
      d(ink, x - 6, y - 1, 9, 1)
    },
  },
  books: {
    w: 28, h: 18, from: 14, at: [[2, 6]],
    paint({ d }, x, y) {
      for (const [u, v, wide, tone, light] of /** @type {any[]} */ ([[-12, 5, 24, '#6d3945', '#a65d4a'], [-9, 10, 20, '#3d4a50', '#7d8a63'], [-11, 14, 21, '#7a3458', '#d07a80']])) {
        const tall = v === 14 ? 4 : 5
        d(ink, x + u, y - v, wide, tall)
        d(tone, x + u + 1, y - v + 1, wide - 2, tall - 2)
        d(light, x + u + 1, y - v + 1, 5, tall - 2)
        d('#e3b98f', x + u + wide - 5, y - v + 1, 4, tall - 2)
      }
    },
  },
  tin: {
    w: 32, h: 10, from: 3, at: [[-8, 4], [0, 9], [8, 6]],
    paint({ d }, x, y) {
      d(ink, x - 14, y - 6, 28, 6)
      d('#8a7f9e', x - 13, y - 5, 26, 4)
      d('#c9d7e8', x - 13, y - 5, 26, 1)
      d('#3f7083', x - 8, y - 4, 16, 2)
      d('#dfeee0', x - 2, y - 4, 5, 1)
      // The lid is still rolled up on its key.
      d(ink, x + 11, y - 10, 5, 6)
      d('#c9d7e8', x + 12, y - 9, 2, 4)
    },
  },
  // Bent, and driven into the wall by its handle.
  spoon: {
    w: 26, h: 16, from: 4, at: [[4, 6]],
    paint({ d }, x, y) {
      d(ink, x - 3, y - 5, 15, 5)
      d('#8a7f9e', x - 2, y - 4, 13, 3)
      d('#e8d8c8', x - 2, y - 4, 13, 1)
      for (let n = 0; n < 9; n++) {
        d(ink, x - 4 - n, y - 5 - R(n * n * 0.09), 2, 4)
        d('#c9b3c0', x - 4 - n, y - 4 - R(n * n * 0.09), 1, 2)
      }
    },
  },
} // prettier-ignore

const pictures = {}
const pictureOf = (on) => {
  const { w, h, paint } = holders[on]
  return (pictures[on] ??= still(w, h, (b) => paint(b, w >> 1, h)))
}
const stumps = {}
const stumpOf = (tall) => (stumps[tall] ??= still(9, tall + 3, (b) => stump(b, 4, tall + 3, tall)))

const kind = {
  layer: -1,
  light: (it) => ({ x: it.x, y: it.y - it.h - 3, radius: it.radius, hot: true }),
  paint(it, b, w, t) {
    const { at, from } = holders[it.on]
    const [x, y] = [R(it.x), R(it.y)]
    pictureOf(it.on)(b.ctx, x, y)
    for (const [u, tall] of at) {
      stumpOf(tall)(b.ctx, x + u, y - from)
      flame(b, x + u, y - from - tall, 0.2, w.reduced ? 0 : t + it.homeX + u)
    }
    emit(b.ctx, x, y - it.h - 3, it.radius, amber, 1.05)
  },
}

/**
 * A candle, and what somebody has found to put it in: a saucer, the lid of a jar, a thimble, a bottle, a cup without
 * its handle, three books, a tin with three stumps in it, or a spoon in the wall (`dy` lifts it off the floor).
 * @param {{ on: string, radius?: number, [more: string]: any }} options
 */
export const taper = ({ on, radius = 60, ...more }) => {
  const { from, at } = holders[on]
  return { kind, on, radius, w: 12, h: from + Math.max(...at.map(([, tall]) => tall)), ...more }
}
