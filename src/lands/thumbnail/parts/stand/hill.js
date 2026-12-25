import { cream, ink, peach } from '../../../../art/brush.js'
import { scenery } from '../dotted.js'

// What stands about in the hill and on it. All of it was put there by somebody, and most of it is too small to be
// seen without a lamp.

const [wood, pale, deep] = ['#84614f', '#b0805a', '#5a3d45']
const iron = { dark: '#343c58', face: '#4f5a72', light: '#8da0c0' }
/** @param {{ w: number, h: number, layer?: number, paint: (b: any) => void, live?: any }} plan */
const stands = ({ w, h, layer = -4, ...plan }) => ({ w, h, kind: scenery({ w, h, layer, ...plan }) })

/** A frame of posts under the roof of the tunnel. */
export const prop = stands({
  w: 80,
  h: 64,
  layer: -7,
  paint({ d }) {
    for (const x of [6, 62]) {
      d(ink, x, 8, 12, 56)
      d(wood, x + 1, 9, 10, 54)
      d(pale, x + 1, 9, 2, 54)
      for (let y = 18; y < 60; y += 17) d(deep, x + 5, y, 2, 9)
      d(ink, x - 3, 58, 18, 6)
      d('#5d4a55', x - 2, 59, 16, 4)
    }
    d(ink, 0, 0, 80, 12)
    d(wood, 1, 1, 78, 10)
    d(peach, 1, 1, 78, 1)
    for (let x = 9; x < 70; x += 23) d(deep, x, 5, 13, 1)
    for (let n = 0; n < 14; n++) {
      d(ink, 18 + n, 25 - n, 5, 3)
      d(ink, 57 - n, 25 - n, 5, 3)
      d(pale, 19 + n, 26 - n, 3, 1)
      d(pale, 58 - n, 26 - n, 3, 1)
    }
  },
})

/** A barrow with a load of squares that were left over. */
export const barrow = stands({
  w: 62,
  h: 38,
  paint({ d, disk }) {
    for (const [x, y, s, tone, light] of /** @type {[number, number, number, string, string][]} */ ([
      [20, 7, 10, '#6b6a8a', '#a3a3b8'],
      [31, 2, 13, '#8a5a50', '#c08a6a'],
      [11, 12, 8, '#4d6b58', '#86a07a'],
      [41, 9, 9, '#5a5478', '#8f87a8'],
    ])) {
      d(ink, x - 1, y - 1, s + 2, s + 9)
      d(tone, x, y, s, s + 6)
      d(light, x, y, s, 2)
    }
    d(ink, 6, 16, 50, 5)
    for (let n = 0; n < 9; n++) d(ink, 8 + n, 20 + n, 44 - 2 * n, 2)
    d(iron.light, 7, 17, 48, 1)
    for (let n = 0; n < 8; n++) d(n < 3 ? iron.face : iron.dark, 9 + n, 18 + n, 42 - 2 * n, 1)
    // The handles are to the right, and it leans on its foot.
    d(ink, 38, 25, 24, 4)
    d(pale, 39, 26, 22, 1)
    d(ink, 44, 27, 4, 11)
    d(iron.face, 45, 28, 2, 9)
    disk(ink, 15, 30, 8)
    disk(iron.face, 15, 30, 6)
    disk('#1b1530', 15, 30, 3)
    d(iron.light, 14, 24, 3, 1)
  },
})

/** Six small frames for moths. The pins are still there. */
export const mothFrames = stands({
  w: 90,
  h: 56,
  layer: -7,
  paint({ d }) {
    for (let n = 0; n < 6; n++) {
      const [x, y] = [(n % 3) * 31, Math.floor(n / 3) * 28 + (n % 3 === 1 ? 5 : 0)]
      d(ink, x, y, 27, 23)
      d(pale, x + 1, y + 1, 25, 21)
      d(peach, x + 1, y + 1, 25, 1)
      d('#e9dfc4', x + 4, y + 4, 19, 15)
      // Paler where something with four wings used to be.
      if (n !== 4)
        for (const [u, v, w, h] of [
          [6, 6, 6, 6],
          [15, 6, 6, 6],
          [8, 12, 4, 4],
          [15, 12, 4, 4],
        ])
          d('#fffdf2', x + u, y + v, w, h)
      d(ink, x + 13, y + 7, 1, 5)
      d('#c57351', x + 12, y + 6, 3, 2)
      if (n === 4) {
        // One has come back to sleep in its own.
        d('#5d4a55', x + 7, y + 7, 13, 6)
        d('#84614f', x + 9, y + 12, 9, 3)
        d(ink, x + 13, y + 6, 1, 9)
      }
    }
  },
})

/** A table for paste and shears, with half of a picture on it. */
export const pasteTable = stands({
  w: 54,
  h: 48,
  paint({ d }) {
    const top = 27
    for (const x of [5, 44]) {
      d(ink, x, top + 4, 5, 17)
      d(wood, x + 1, top + 4, 3, 16)
    }
    d(ink, 7, 40, 40, 3)
    d(ink, 0, top, 54, 6)
    d(pale, 1, top + 1, 52, 4)
    d(peach, 1, top + 1, 52, 1)
    // The pot with its brush, a picture held down by a stone, and a roll of brown paper.
    d(ink, 5, top - 11, 13, 12)
    d('#e9dfc4', 6, top - 10, 11, 10)
    d('#b8a888', 13, top - 10, 4, 10)
    d(cream, 8, top - 9, 2, 5)
    d(ink, 13, top - 24, 3, 15)
    d('#c57351', 14, top - 23, 1, 11)
    d(ink, 22, top - 3, 19, 4)
    d(cream, 23, top - 2, 17, 2)
    d('#cf6a5d', 24, top - 2, 7, 1)
    d(ink, 33, top - 7, 8, 5)
    d('#8f9a86', 34, top - 6, 6, 3)
    for (const [y, tone] of /** @type {[number, string][]} */ ([
      [top - 6, '#a97a5b'],
      [top - 12, '#8a5a50'],
    ])) {
      d(ink, 42, y - 1, 11, 7)
      d(tone, 43, y, 9, 5)
      d(peach, 43, y, 9, 1)
      d(ink, 51, y + 2, 1, 1)
    }
  },
})

/** Coats by the paper wall: one large, one small, one for something with four arms. */
export const coats = stands({
  w: 92,
  h: 76,
  layer: -6,
  paint({ d }) {
    d(ink, 0, 6, 92, 7)
    d(pale, 1, 7, 90, 5)
    d(peach, 1, 7, 90, 1)
    const coat = (x, long, tone, light, arms) => {
      d(ink, x + 7, 9, 3, 8)
      d(ink, x + 3, 16, 12, long)
      d(ink, x + 1, 19, 16, long - 5)
      d(tone, x + 4, 17, 10, long - 2)
      d(tone, x + 2, 20, 14, long - 8)
      d(light, x + 3, 20, 2, long - 9)
      d(ink, x + 9, 20, 1, long - 6)
      for (let n = 0; n < arms; n++) {
        d(ink, x - 2, 22 + n * 13, 5, 16)
        d(ink, x + 15, 22 + n * 13, 5, 16)
        d(tone, x - 1, 23 + n * 13, 3, 14)
        d(tone, x + 16, 23 + n * 13, 3, 14)
      }
      for (let y = 25; y < long + 10; y += 7) d(cream, x + 11, y, 2, 2)
    }
    coat(5, 48, '#46527e', '#7180aa', 1)
    coat(33, 27, '#b0584c', '#e5875a', 1)
    coat(64, 56, '#5b6b4c', '#92a06a', 2)
    d(ink, 28, 2, 3, 9)
    d(ink, 57, 2, 3, 9)
  },
})

/** Wet umbrellas in a drain-pipe. */
export const umbrellas = stands({
  w: 26,
  h: 46,
  paint({ d }) {
    for (const [x, y, tone] of /** @type {[number, number, string][]} */ ([
      [6, 6, '#c57351'],
      [13, 0, '#2f7f97'],
      [18, 9, '#5d4a55'],
    ])) {
      d(ink, x - 1, y, 4, 22)
      d(tone, x, y + 7, 2, 18)
      d(ink, x + 1, y - 0, 5, 2)
      d(ink, x + 5, y, 2, 5)
    }
    d(ink, 3, 22, 20, 24)
    d(iron.face, 4, 23, 18, 22)
    d(iron.light, 5, 23, 3, 22)
    d(iron.dark, 16, 23, 5, 22)
    d(ink, 1, 21, 24, 4)
    d(iron.light, 2, 22, 22, 1)
  },
})
