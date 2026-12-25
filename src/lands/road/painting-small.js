import { peach, cream } from '../../art/brush.js'
import { people } from './painting-people.js'

const R = Math.round
const S = Math.sin
export const small = 48

/** The same as it hangs on the wall, 48 by 48: not made smaller but painted again. */
export function paintSmall({ d }) {
  for (const [i, tone] of [
    '#23244b',
    '#30305c',
    '#4a3b69',
    '#6d4a70',
    '#965a72',
    '#bd6c6c',
    '#e58f64',
    '#ffc27a',
  ].entries())
    d(tone, 0, i * 3, 48, 48)
  for (const [x, y] of [
    [4, 2],
    [15, 1],
    [25, 3],
    [34, 1],
    [19, 7],
    [30, 6],
    [11, 6],
  ])
    d(cream, x, y)
  d(cream, 40, 2, 2, 4)
  d(cream, 39, 3, 1, 2)
  d('#c97a78', 14, 11, 12, 1)
  d('#7d5278', 16, 10, 9, 1)
  d('#ec9c74', 28, 14, 10, 1)
  d('#ffbc80', 8, 16, 9, 1)
  // Hills, the sun, the lake.
  d('#fff3bb', 23, 21, 5, 3)
  d('#ffdc94', 24, 20, 3, 1)
  for (let x = 0; x < 48; x++) {
    const y = 22 - R(2.4 * Math.exp(-(((x - 17) / 6) ** 2)) + Math.exp(-(((x - 33) / 4) ** 2)))
    d(Math.abs(x - 25) < 3 ? '#bd6c6c' : '#7a4f70', x, Math.abs(x - 25) < 3 ? 23 : y, 1, 4)
  }
  d('#4a3b60', 17, 17, 1, 3)
  d('#4a3b60', 16, 17, 3, 1)
  d('#4a3b60', 31, 18, 1, 3)
  d(peach, 31, 18)
  for (const [i, tone] of ['#dd8564', '#b0686e', '#6d4a74', '#3d3d6b', '#28335f'].entries())
    d(tone, 0, 24 + i * 2, 48, 24)
  for (let y = 24; y < 36; y++)
    if (y % 2 === 0 || y < 27) d(y < 29 ? '#ffdc94' : '#f3a765', 24 - (y % 3), y, 3, 1)
  // Pines, and the cabin with its lamp.
  for (const [x, top, foot, wide] of [
    [1, 9, 36, 3],
    [5, 15, 35, 3],
    [9, 22, 35, 2],
    [47, 14, 30, 2],
    [34, 21, 31, 2],
  ])
    for (let y = top; y < foot; y++) {
      const half = R(((y - top) / (foot - top)) * wide + ((y - top) % 3) * 0.4)
      d('#2a2546', x - half, y, 2 * half + 1, 1)
    }
  d('#2c2a4a', 32, 30, 16, 8)
  d('#8a5a5c', 34, 30, 14, 1)
  d('#5d3a4c', 37, 22, 10, 8)
  for (let j = 0; j < 5; j++) d(j ? '#7b4350' : '#c0705a', 40 - j, 17 + j, 4 + 2 * j, 1)
  d('#8b4f50', 44, 15, 2, 4)
  for (const [x, y] of [
    [45, 13],
    [44, 12],
    [44, 10],
    [45, 9],
    [44, 7],
  ])
    d('#8b6684', x, y, 1, 1)
  d('#ffb45c', 38, 24, 3, 3)
  d('#ffe2a0', 38, 24, 2, 2)
  d('#ffb45c', 44, 24, 2, 3)
  d('#dc7145', 42, 25, 1, 5)
  // The bridge.
  for (let x = 7; x < 36; x++) {
    const y = 30 + R(S(((x - 7) / 28) * Math.PI))
    d('#3a2a45', x, y, 1, 1)
    d('#dc8a5c', x, y - 1, 1, 1)
    if (x % 5 === 2) d('#3a2a45', x, y - 3, 1, 6)
    if (x % 10 === 2) d('#ffe2a0', x, y - 4, 1, 1)
  }
  // The bank, and everybody on it.
  for (let x = 0; x < 48; x++) {
    const near = Math.abs(x - 24)
    d('#6a4050', x, 36, 1, 12)
    d(near < 15 ? '#bf7161' : '#8a5060', x, 36, 1, 1)
    d('#96553f', x, 42 + (near >> 3), 1, 6)
    d('#c9743f', x, 45 + (near >> 3), 1, 6)
  }
  for (const [i, { x, tall, coat, hair }] of people.entries()) {
    const u = R(x / 4.2) + (x > 96 ? 1 : 0)
    const foot = 42 + (i % 2)
    const high = R(tall / 4.6)
    d('#2b2140', u, foot, 1, 1)
    d(coat, u, foot - high + 1, 1, high - 1)
    d(hair, u, foot - high, 1, 1)
  }
  d('#f0a04c', 21, 46, 7, 2)
  d('#e5653f', 23, 43, 3, 4)
  d('#ffb45c', 23, 44, 2, 3)
  d('#fff3bb', 24, 45, 1, 2)
}
