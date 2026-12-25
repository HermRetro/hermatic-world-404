import { hull } from '../../kit/behind/marks.js'
import { piece, trail } from './distance.js'

// High over the edge, where she only ever passes on a slab: rooms of a house that left one after the other,
// each with what was standing on its floor. They wait up there in the order in which they went.
const R = Math.round

const air = {
  body: '#ad90a9',
  shade: '#93799a',
  lit: '#f1d8d0',
  pale: '#cfb0ba',
  dots: '#f8e8dc',
}
const [dark, face, light, glow] = ['#7c6a8a', '#94799a', '#e6c4c4', '#ffcc87']

// Each stands on (x, y), the middle of its foot.
const furniture = {
  // The front door, ajar, with its step and its letterbox.
  door({ d }, x, y) {
    d(dark, x - 14, y - 50, 28, 50)
    d(glow, x - 11, y - 47, 22, 47)
    d('#fff3bb', x - 11, y - 47, 6, 47)
    hull({ d }, face, [
      [x + 11, y - 47],
      [x - 1, y - 42],
      [x - 1, y + 3],
      [x + 11, y],
    ])
    d(dark, x + 1, y - 22, 5, 2)
    d(light, x - 14, y - 51, 28, 1)
    d(face, x - 20, y - 3, 40, 3)
    d(light, x - 20, y - 4, 40, 1)
    // What comes out of it falls on the grass before it.
    d('#ffcc8770', x - 34, y, 24, 2)
  },
  stairs({ d }, x, y) {
    for (let n = 0; n < 11; n++) {
      d(face, x - 40 + n * 7, y - 6 - n * 6, 7, 6 + n * 6)
      d(light, x - 40 + n * 7, y - 7 - n * 6, 8, 1)
      if (n % 2) d(dark, x - 38 + n * 7, y - 28 - n * 6, 1, 21)
    }
    for (let n = 0; n < 72; n++) d(dark, x - 40 + n, y - 22 - R(n * 0.857), 1, 2)
  },
  bed({ d }, x, y) {
    d(dark, x - 30, y - 24, 3, 24)
    d(dark, x + 28, y - 15, 3, 15)
    d(face, x - 28, y - 11, 57, 7)
    d(light, x - 27, y - 15, 16, 5)
    for (let u = 0; u < 40; u++)
      d(u % 6 < 3 ? '#cfb0ba' : light, x - 11 + u, y - 14 + R(Math.sin(u * 0.4)), 1, 7)
    d(dark, x + 41, y - 14, 1, 14)
    d(dark, x + 36, y - 15, 12, 2)
    d(glow, x + 39, y - 24, 6, 6)
    d('#ffcc8740', x + 32, y - 31, 20, 20)
  },
  table({ d }, x, y) {
    d(dark, x - 16, y - 15, 2, 15)
    d(dark, x + 14, y - 15, 2, 15)
    d(light, x - 22, y - 18, 44, 2)
    d(face, x - 22, y - 16, 44, 2)
    for (const side of [-1, 1]) {
      d(dark, x + side * 34 - 1, y - 26, 2, 26)
      d(dark, x + side * 28 - 5, y - 11, 11, 2)
      d(dark, x + side * 23 - 1, y - 9, 2, 9)
    }
    d(face, x - 5, y - 24, 9, 6)
    d(light, x - 5, y - 24, 9, 1)
    d(face, x + 4, y - 23, 4, 1)
  },
  clock({ d, disk }, x, y) {
    d(face, x - 8, y - 56, 16, 56)
    d(light, x - 8, y - 57, 16, 1)
    d(dark, x - 5, y - 32, 10, 24)
    d(light, x, y - 30, 1, 13)
    disk(glow, x, y - 16, 2)
    disk(dark, x, y - 46, 7)
    disk(light, x, y - 46, 5)
    d(dark, x, y - 50, 1, 5)
    d(dark, x, y - 46, 4, 1)
  },
  chimney({ d }, x, y) {
    hull({ d }, face, [
      [x - 44, y],
      [x - 8, y - 34],
      [x + 8, y - 34],
      [x + 44, y],
    ])
    for (let v = 6; v < 34; v += 7) d(dark, x - 40 + v * 1.03, y - v, 80 - v * 2.06, 1)
    d(face, x + 10, y - 52, 13, 34)
    d(light, x + 9, y - 54, 15, 2)
    d(light, x - 8, y - 35, 16, 1)
    d(glow, x - 6, y - 18, 11, 9)
    d(dark, x, y - 18, 1, 9)
    // Smoke falls here.
    for (let n = 0; n < 26; n++)
      d('#f8e8dcb0', x + 25 + n * 1.3 + R(2 * Math.sin(n * 0.7)), y - 52 + n * 3, 4, 3)
  },
}

/** `list` holds `[x, y, wide, deep, what stands on it]`. */
export function household({ list, period, up = 330, down = 330 }) {
  return {
    period,
    up,
    down,
    over: null,
    under: null,
    ground: () => 0,
    *paint(b) {
      for (const [n, [x, y, wide, deep, what]] of list.entries()) {
        const middle = x + wide / 2
        const next = list[n + 1]
        if (next) trail(b, [next[0] + next[2] / 2, next[1] - 6], [middle, y - 6], air.dots)
        piece(b, { x, y, wide, deep, air, seed: 40 + n * 5 })
        furniture[what](b, R(middle), y)
        yield
      }
    },
  }
}
