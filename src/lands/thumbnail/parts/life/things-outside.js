import { cream, ink, peach } from '../../../../art/brush.js'

// Small things out in the open.

const R = Math.round
const iron = ['#343c58', '#4f5a72', '#8da0c0']
const pale = '#e9dfc4'
const up = (u) => Math.sin(Math.min(1, Math.max(0, u)) * Math.PI)
const wave = (u, n, far) => R(Math.sin(u * n * 2 * Math.PI) * far * (1 - u))
/** @param {any[]} all */
const list = (all) => all

/**
 * `w`, `h`, the word on the button, what is heard, how long it lasts, and `paint(d, u, n)`: `u` goes from 0 to 1 after
 * it was touched and is 1 at rest, `n` says how often it was.
 * @type {Record<string, any>}
 */
export const outside = {
  // Its seeds go off, and the next evening it has new ones.
  clock: {
    w: 14,
    h: 20,
    word: 'Blow',
    noise: 'gust',
    lasts: 7,
    puff: { count: 9, vy: -26, gravity: -6, spread: 30, life: 2.4, colors: [cream, pale] },
    paint(d, u) {
      d('#5f8a63', 6, 7, 2, 13)
      d('#a9b86a', 3, 16, 4, 2)
      d('#5f8a63', 8, 14, 4, 2)
      const full = u >= 1 ? 5 : u > 0.75 ? R((u - 0.75) * 20) : 1
      if (full > 1)
        for (let v = -full; v <= full; v++)
          for (let k = -full; k <= full; k++)
            if (k * k + v * v <= full * full && (k + v) % 2 === 0) d(cream, 7 + k, 5 + v)
      d('#c98446', 6, 4, 2, 3)
    },
  },
  // Five stones, the upper one with a hop.
  cairn: {
    w: 18,
    h: 24,
    word: 'Tap',
    noise: 'stone-tap',
    lasts: 0.7,
    paint(d, u) {
      const hop = R(up(u) * 5)
      for (const [y, half, tone] of list([
        [19, 8, '#5d6480'],
        [14, 7, '#77708c'],
        [9, 5, '#5d6480'],
        [5 - R(hop / 2), 4, '#8d88a8'],
        [1 - hop + 1, 2, '#a97a5b'],
      ])) {
        d(ink, 9 - half - 1, y - 1, half * 2 + 2, 6)
        d(tone, 9 - half, y, half * 2, 4)
        d('#c5b6b1', 9 - half + 1, y, half, 1)
      }
    },
  },
  // Somebody lives in the pot. They look who it was.
  pot: {
    w: 18,
    h: 26,
    word: 'Knock',
    noise: 'porcelain',
    lasts: 2.6,
    paint(d, u) {
      const out = u >= 1 ? 0 : R(Math.min(1, u * 6, (1 - u) * 5) * 8)
      if (out) {
        d(ink, 4, 14 - out, 10, out + 2)
        d('#8a6a5a', 5, 15 - out, 8, out + 1)
        if (out > 5) for (const x of [6, 10]) d(cream, x, 17 - out, 2, 2)
        if (out > 5) for (const x of [6, 10]) d(ink, x + (u > 0.5 ? 1 : 0), 17 - out, 1, 2)
      }
      d(ink, 1, 13, 16, 5)
      d('#cf6a5d', 2, 14, 14, 3)
      d(peach, 2, 14, 14, 1)
      d(ink, 3, 17, 12, 9)
      d('#a45658', 4, 17, 10, 8)
      d('#cf6a5d', 4, 17, 3, 8)
    },
  },
  // Water stands in it, or did.
  pail: {
    w: 18,
    h: 20,
    word: 'Tap',
    noise: 'drip',
    lasts: 1.1,
    paint(d, u) {
      const lean = u >= 1 ? 0 : wave(u, 3, 2)
      d(iron[2], 2 + lean, 3, 1, 5)
      d(iron[2], 15 + lean, 3, 1, 5)
      d(iron[2], 3 + lean, 2, 12, 1)
      d(ink, 1, 6, 16, 4)
      d(iron[2], 2, 7, 14, 1)
      d('#3d6a86', 2, 8, 14, 1)
      if (u < 1) d('#97f5e7', R(8 - u * 6), 8, R(2 + u * 12), 1)
      d(ink, 2, 10, 14, 10)
      d(iron[1], 3, 10, 12, 9)
      d(iron[2], 3, 10, 3, 9)
      d(iron[0], 3, 14, 12, 1)
    },
  },
  // A little wheel of paper on a stick.
  wheel: {
    w: 20,
    h: 32,
    word: 'Blow',
    noise: 'gust',
    lasts: 3,
    paint(d, u, n) {
      d(ink, 9, 9, 3, 23)
      d('#b0805a', 10, 10, 1, 22)
      const turn = (u >= 1 ? 0 : (1 - (1 - u) ** 2) * 9) * Math.PI + n
      for (let k = 0; k < 4; k++) {
        const a = turn + (k * Math.PI) / 2
        for (let far = 2; far < 9; far++) {
          const [x, y] = [10 + Math.cos(a) * far, 9 + Math.sin(a) * far]
          d(['#cf6a5d', '#ffcc87', '#4d9a9d', '#f2dcc2'][k], R(x) - 1, R(y) - 1, 3, 3)
        }
      }
      d(ink, 9, 8, 3, 3)
      d(cream, 10, 9)
    },
  },
  // A box with a handle. It knows four bars of something and always stops at the same place.
  box: {
    w: 20,
    h: 16,
    word: 'Turn',
    noise: 'music-box',
    lasts: 3,
    paint(d, u) {
      const a = u >= 1 ? 0 : u * 6 * Math.PI
      d(ink, 1, 4, 15, 12)
      d('#84614f', 2, 5, 13, 10)
      d('#b0805a', 2, 5, 13, 2)
      for (const x of [4, 7, 10]) d(ink, x, 9, 1, 4)
      const [x, y] = [16 + R(Math.cos(a) * 2), 9 + R(Math.sin(a) * 4)]
      d(iron[2], 15, 9, 2, 2)
      d(ink, x - 1, y - 1, 4, 4)
      d(peach, x, y, 2, 2)
      if (u < 1) d(cream, 4 + (R(u * 11) % 3) * 3, 9, 1, 4)
    },
  },
}
