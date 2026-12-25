import { warm } from '@hermretro/hermatic-engine/rendering/batch'
import { emit } from '../../../lighting/lights.js'
import { still } from '../../kit/paint/decor.js'
import { broken } from '../tower/times.js'

// The long table, laid for six. There are chairs for five. What stands on it is where T says: before the beginning
// the spoons tremble, when the roof comes in everything takes a leap, and soup that has leapt hangs over its plate.
const R = Math.round
const [ink, dark, wood, face, light, rim] = [
  '#2a2440',
  '#5a3142',
  '#8f4d49',
  '#c57351',
  '#ffcc87',
  '#fff3bb',
]
const cloth = ['#f1e6c8', '#d5c3a4', '#a8937f']
// From the middle of the sixth place, in pixels: the table from its left to its right end, and how high it is.
export const left = -34
export const right = 40
export const high = 21

const board = still(right - left + 8, high + 2, (b, w) => {
  const { d } = b
  for (const u of [10, w - 16]) {
    d(ink, u - 1, 8, 7, high - 6)
    d(wood, u, 8, 5, high - 7)
    d(face, u, 8, 2, high - 7)
  }
  d(ink, 1, 1, w - 2, 5)
  d(cloth[0], 2, 2, w - 4, 3)
  // The cloth hangs over the edge, in folds.
  for (let u = 2; u < w - 2; u++) {
    const long = 6 + R(2 * Math.sin(u * 0.5) + (u % 13 < 3 ? 2 : 0))
    d(cloth[u % 9 < 6 ? 1 : 2], u, 5, 1, long)
    d(ink, u, 5 + long)
  }
  d(rim, 2, 1, w - 4, 1)
})

const chairBack = still(16, 34, ({ d }) => {
  d(ink, 1, 0, 14, 34)
  d(wood, 2, 1, 12, 32)
  d(face, 2, 1, 2, 32)
  d(light, 2, 1, 12, 1)
  for (const v of [6, 14]) {
    d(ink, 4, v, 8, 5)
    d(dark, 5, v + 1, 6, 4)
  }
})

/** Where the four who have gone were sitting, and which way they looked. */
export const seats = [
  { u: -44, dir: 1, end: true },
  { u: -23, dir: 1 },
  { u: -10, dir: -1 },
  { u: 22, dir: -1 },
]

/** The chairs behind the table. */
export function chairs(b, x, y) {
  for (const { u } of seats) chairBack(b.ctx, x + u, y)
}

const leap = (t, n) => {
  const u = (t - broken.supperRoof - n * 0.03) / 0.9
  return u > 0 && u < 1 ? R(11 * 4 * u * (1 - u)) : 0
}

/** What stands on it, at a time. */
export function laid(b, x, y, t, reduced) {
  const top = y - high
  board(b.ctx, (left + right) / 2 + x, y)
  // At six before, the spoons begin.
  const shaking = t > -6 && t < 0 && !reduced
  for (const [n, u] of [-30, -18, -5, 12, 24, 34].entries()) {
    const up = leap(t, n)
    const shiver = shaking ? Math.floor(t * 14 + n) % 2 : 0
    b.d(ink, x + u - 5, top - 2 - up, 11, 3)
    b.d(rim, x + u - 4, top - 2 - up, 9, 1)
    // The soup stays up a little longer.
    const soup = Math.max(up, leap(t - 0.16, n) + (leap(t - 0.16, n) ? 3 : 0))
    b.d(face, x + u - 3, top - 3 - soup, 7, 1)
    if (soup > up) b.d(light, x + u + 1, top - 5 - soup, 2, 1)
    b.d(light, x + u + 6 + shiver, top - 1 - up, 1, 2)
  }
  // The bread, and two candles in one stick.
  b.d(ink, x + 1, top - 6 - leap(t, 2), 9, 6)
  b.d('#d99a5f', x + 2, top - 5 - leap(t, 2), 7, 4)
  b.d(light, x + 2, top - 5 - leap(t, 2), 6, 1)
  for (const u of [-12, 18]) {
    const up = leap(t, 1)
    b.d(ink, x + u - 1, top - 13 - up, 4, 13)
    b.d(cloth[0], x + u, top - 12 - up, 2, 8)
    b.d('#a8664f', x + u - 1, top - 4 - up, 4, 3)
    const lick = reduced ? 0 : R(Math.sin(t * 6 + u))
    b.d(light, x + u + (lick > 0 ? 1 : 0), top - 16 - up, 1, 1)
    b.d(rim, x + u, top - 15 - up, 2, 3)
    emit(b.ctx, x + u + 1, top - 15 - up, 46, warm, 0.7)
  }
  // A card at every place.
  for (const u of [-24, -11, 6, 29]) {
    b.d(ink, x + u - 1, top - 4, 5, 4)
    b.d(rim, x + u, top - 3, 3, 2)
  }
}
