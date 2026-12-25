import { corner } from '../lattice.js'
import { walls } from '../look.js'
import { coarse } from '../rooms/index.js'
import { dots, haze } from './dots.js'

// Small pictures of rooms as they lie in the dark. They are made from the same map as the dark itself, so that
// whoever compares the two is always right. Everything is given in squares of the land, two to a dot.

const evening = ['#232a5a', '#4a3a62', '#694459', '#9b5650', '#c57351', '#ed965b', '#ffcc87', '#ffe0a0']
const hexOf = (n) =>
  '#' +
  [n & 255, (n >> 8) & 255, (n >> 16) & 255].map((one) => one.toString(16).padStart(2, '0')).join('')

const spark = '#ffdf85'
const shaft = '#c57351'
const glass = '#6fb6bd'

/** `at` its upper left square, `size` in dots, `dot` where she is, `things` `[col, row, wide, high, tone]`. */
export const pictures = {
  jetty: {
    at: [200, 38],
    size: [20, 10],
    dot: [224, 48],
    things: [
      [224, 50, 2, 2, '#84614f'],
      [216, 50, 2, 2, spark],
    ],
  },
  lawn: { at: [40, 42], size: [20, 10], dot: [42, 52], things: [] },
  hall: {
    at: [90, 36],
    size: [10, 20],
    dot: [98, 67],
    things: [
      [97, 69, 5, 5, shaft],
      [104, 70, 2, 2, spark],
    ],
  },
  hallAfterRide: { at: [90, 36], size: [10, 20], dot: [98, 72], things: [[104, 70, 2, 2, spark]] },
  cellar: {
    at: [120, 58],
    size: [20, 10],
    dot: [136, 72],
    things: [130, 133, 136, 139, 142].map((col) => [col, 69, 2, 2, glass]),
  },
  sky: { at: null, size: [20, 10], dot: [18, 9], things: [] },
  terrace: {
    at: [164, 20],
    size: [20, 10],
    dot: [182, 30],
    things: [
      [181, 29, 4, 4, '#1d2a2c'],
      [186, 25, 1, 7, '#343c58'],
      [185, 25, 3, 1, '#343c58'],
    ],
  },
}

function tones({ at, size: [wide, high] }) {
  const [rock, wall] = [dots(0), haze(walls, 0)]
  return Array.from({ length: high }, (_, r) =>
    Array.from({ length: wide }, (_, c) => {
      const air = evening[Math.floor((r / high) * evening.length)]
      if (!at) return air
      const [col, row] = [at[0] + c * 2, at[1] + r * 2]
      const sign = coarse[row][col]
      const [x, y] = [corner[0] + col * 16 + 16, corner[1] + row * 16 + 16]
      return sign === ':' ? air : hexOf(sign === '.' ? wall.tone(x, y, 64) : rock.tone(x, y, 16))
    }),
  )
}
const made = new Map()

/** Paints one of them with its upper left corner at x, y; `half` pixels to a square. */
export function stamp({ d }, name, x, y, half) {
  const picture = pictures[name]
  if (!made.has(name)) made.set(name, tones(picture))
  const [left, top] = picture.at ?? [0, 0]
  for (const [r, line] of made.get(name).entries())
    for (const [c, tone] of line.entries())
      d(tone, x + c * 2 * half, y + r * 2 * half, 2 * half, 2 * half)
  // The cable hangs through a little.
  if (!picture.at)
    for (let c = 0; c < 40; c++) {
      const sag = Math.round((7 + 2.4 * Math.sin((c / 39) * Math.PI)) * half)
      d('#11172f', x + c * half, y + sag, half, Math.max(1, half >> 1))
    }
  for (const [col, row, wide, high, tone] of picture.things)
    d(tone, x + (col - left) * half, y + (row - top) * half, wide * half, high * half)
  // She fits nothing: white above, black below.
  const [u, v] = [x + (picture.dot[0] - left) * half, y + (picture.dot[1] - top) * half]
  d('#ffffff', u, v, 2 * half, half)
  d('#05070f', u, v + half, 2 * half, half)
}

/** How large one is, in pixels. */
export const sizeOf = (name, half) => pictures[name].size.map((n) => n * 2 * half)
