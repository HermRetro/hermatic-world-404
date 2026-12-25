import { cream } from '../../../art/brush.js'
import { speck } from '../../kit/paint/raster.js'
import { night } from './house.js'
import { kerb } from './street.js'

// Below the street: the wall of the quay with whoever lives in it, the steps, and the ground down to the water.
const R = Math.round
const S = Math.sin
const sand = 174

export function quay({ d }) {
  d('#4b3859', 0, kerb, 384, 46)
  for (let row = 0; row < 5; row++) {
    const y = kerb + 5 + row * 7
    d('#33264a', 0, y + 6, 384, 1)
    for (let n = -1; n < 24; n++) {
      const x = n * 17 + (row % 2) * 8 + R(speck(n, row, 81) * 4)
      const long = 15 + R(speck(n + 1, row, 81) * 3)
      const one = speck(n, row, 82)
      d(one > 0.75 ? '#60476a' : one < 0.2 ? '#412f50' : '#4b3859', x, y, long, 6)
      d(one > 0.6 ? '#7d5c76' : '#5b4365', x, y, long, 1)
      d('#33264a', x - 1, y, 1, 6)
    }
  }
  // The stones along the edge have seen the sun all day.
  d(night, 0, kerb - 1, 384, 6)
  d('#a96a68', 0, kerb, 384, 3)
  d('#eda06c', 0, kerb, 384, 1)
  for (let x = 6; x < 384; x += 21) d('#6b4660', x, kerb, 1, 3)
}

export function beach({ d }) {
  const edge = (x) => sand + R(2 * S(x * 0.045) + S(x * 0.17))
  for (let x = 0; x < 384; x++) {
    d('#2c2142', x, edge(x) - 2, 1, 3)
    d('#6d4a62', x, edge(x) + 1, 1, 60)
    d('#7f5669', x, edge(x) + 14 + R(2 * S(x * 0.08)), 1, 60)
    if (speck(x >> 1, 1, 83) > 0.4) d('#96626c', x, edge(x) + 15 + R(2 * S(x * 0.08)), 1, 1)
  }
  for (let i = 0; i < 210; i++) {
    const x = R(speck(i, 1, 84) * 384)
    const y = sand + 5 + R(speck(i, 2, 84) * 34)
    const w = 1 + R(speck(i, 3, 84) * 3)
    d('#4a3350', x, y + 1, w, 1)
    d(speck(i, 4, 84) > 0.7 ? '#d9927a' : '#96626c', x, y, w, 1)
  }
}

/** Ivy that has found its way down from the street. */
export function ivy({ d }) {
  for (const [x, long, n] of [
    [88, 13, 1],
    [93, 24, 2],
    [98, 17, 3],
    [103, 9, 4],
    [203, 15, 5],
    [208, 22, 6],
    [214, 10, 7],
    [287, 12, 8],
    [292, 18, 9],
  ])
    for (let v = 0; v < long; v++) {
      const u = x + R(1.4 * S(v * 0.4 + n))
      const y = kerb + 2 + v
      d('#1f2440', u, y, 2, 1)
      if (v % 3 === n % 3) {
        const side = (v + n) % 2 ? 1 : -3
        d('#1f2440', u + side, y, 4, 3)
        d(speck(v, n, 85) > 0.75 ? '#c9835a' : '#4a6158', u + side, y, 3, 2)
        d('#7d9270', u + side, y, 1, 1)
      }
    }
}

/** Where the street ends. */
export function steps({ d }) {
  const [x, w] = [310, 74]
  for (let i = 0; i < 8; i++) {
    const y = kerb - 1 + i * 7
    const out = i
    d(night, x - out - 1, y, w + 2 * out + 2, 8)
    d('#8a5a6c', x - out, y, w + 2 * out, 3)
    d('#eda06c', x - out, y, w + 2 * out, 1)
    d('#4b3859', x - out, y + 3, w + 2 * out, 4)
    for (let n = 0; n < 5; n++) d('#33264a', x + 8 + n * 15 + (i % 2) * 7, y + 3, 1, 4)
  }
}

/** A drain with somebody in it who has come for the other half of the sandwich. */
export function otter({ d, disk }) {
  disk('#33264a', 15, 161, 13, 12)
  disk('#7d5c76', 15, 161, 12, 11)
  disk('#191430', 15, 162, 10, 9)
  for (let y = 172; y < 190; y++) d(y % 3 ? '#5d6fa4' : '#99b4d0', 9 + (y % 2), y, 5, 1)
  disk(night, 16, 165, 8, 7)
  disk('#8a5a4c', 16, 165, 7, 6)
  disk('#d9a986', 18, 168, 5, 3)
  d(night, 9, 158, 4, 4)
  d('#8a5a4c', 10, 159, 2, 2)
  d(night, 19, 158, 4, 4)
  d('#8a5a4c', 20, 159, 2, 2)
  d('#11172f', 14, 163, 2, 2)
  d('#11172f', 20, 163, 2, 2)
  d('#11172f', 17, 166, 3, 2)
  d(night, 15, 170, 11, 5)
  d('#ffcc87', 16, 171, 9, 1)
  d('#99e3ca', 16, 172, 9, 1)
  d('#e8a86e', 16, 173, 9, 1)
}

/** A mole who has dug for bread before. */
export function mole({ d, disk }) {
  disk('#191430', 178, 165, 9, 8)
  d('#6d4a62', 166, 173, 25, 3)
  disk('#8a5a5c', 168, 175, 5, 2)
  disk(night, 178, 167, 7, 7)
  disk('#5b5470', 178, 167, 6, 6)
  d('#f39b9b', 172, 167, 3, 3)
  d(night, 176, 165, 2, 1)
  d(cream, 179, 164, 3, 3)
  d(night, 180, 165, 1, 1)
  d('#c0705a', 175, 160, 8, 2)
  d('#e17c50', 176, 158, 6, 2)
  d('#f39b9b', 171, 172, 5, 2)
  d('#f39b9b', 180, 172, 5, 2)
}

/** One stone has come loose. Behind it, it is night already. */
export function loose({ d }) {
  d('#7d5c76', 255, 153, 13, 13)
  d('#0e1030', 256, 154, 11, 11)
  d(cream, 259, 157)
  d('#8f86b8', 263, 161)
  d('#8f86b8', 264, 156)
}

export function fallen({ d }) {
  const [x, y] = [256, 199]
  d('#2c2142', x - 2, y + 9, 16, 2)
  d(night, x - 1, y - 1, 12, 11)
  d('#6b5578', x, y, 10, 9)
  d('#b48a98', x, y, 10, 1)
  d('#b48a98', x, y, 1, 9)
  d('#33264a', x + 1, y + 5, 9, 1)
  d('#33264a', x + 5, y + 1, 1, 4)
}
