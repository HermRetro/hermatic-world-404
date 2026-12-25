import { gold } from '@hermretro/hermatic-engine/rendering/batch'
import { fuss } from '../../parts/fuss.js'
import { brass, dim, ink } from '../piece.js'

// The pieces of houses in the walls of the hall still belong to somebody. One hardly sees whom.
const R = Math.round
const { sin } = Math

export const hall = [
  // In the pipe sits what was always said to sit there.
  fuss(
    42,
    45,
    44,
    64,
    [0, 0, 46, 32],
    {
      word: 'listen',
      reach: 34,
      lasts: 2.8,
      sounds: [['drip'], ['frog', 1.1, { volume: 0.6 }], ['drip', 2]],
    },
    ({ d }, { age, k }) => {
      // prettier-ignore
      if (age > 0.6 && age % 1.3 > 0.14)
      for (const u of [37, 41]) d('#a9d3a0', u, 5, 2, R(2 * k))
      // From the other one a drop falls to the ceiling.
      const v = 26 - 60 * age * age * 0.5
      if (age < 1.4) d('#a9d3d8', 20, v, 2, 3)
    },
  ),
  // Behind the shutter of the shop they are counting the takings.
  fuss(
    45,
    47,
    52,
    48,
    [6, 4, 38, 42],
    {
      word: 'knock',
      reach: 34,
      lasts: 2.6,
      sounds: [
        ['wood'],
        ['coin', 0.6, { volume: 0.4 }],
        ['coin', 0.9, { volume: 0.4 }],
        ['hush', 1.6, { volume: 0.4 }],
      ],
    },
    ({ d }, { age, k, w, glow }) => {
      // prettier-ignore
      d('#ed965b', 13, 27, w - 26, 16)
      d('#ffe29c', 14, 28, w - 28, 7)
      const x = w / 2 + R(4 * sin(age * 2.4))
      d(ink, x - 3, 33, 7, 10)
      d(ink, x - 5, 31, 11, 2)
      d(ink, x - 3, 28, 7, 3)
      if (age > 1.6) d(ink, 13, 27, w - 26, R(Math.min(1, (age - 1.6) * 2) * 16))
      else glow(w / 2, 34, 36, gold, 0.6 * k)
    },
  ),
  // The door has nothing behind it, and somebody comes to see who is there.
  fuss(
    49,
    52,
    54,
    90,
    [16, 8, 32, 58],
    {
      word: 'knock',
      lasts: 2.8,
      sounds: [
        ['wood'],
        ['wood', 0.18],
        ['behind:steps', 0.5],
        ['clack', 1.2, { volume: 0.5 }],
        ['clack', 2.6, { volume: 0.5 }],
      ],
    },
    ({ d }, { age, glow }) => {
      // prettier-ignore
      if (age < 1.2 || age > 2.6) return
      d(ink, 27, 22, 10, 6)
      d('#ffcc87', 28, 23, 8, 4)
      const look = R(sin((age - 1.2) * 4.6))
      for (const u of [29, 33]) {
        d('#fbeadb', u, 24, 2, 2)
        d(ink, u + (look > 0 ? 1 : 0), 24 + (look < 0 ? 1 : 0), 1, 1)
      }
      d(brass[4], 40, 35, 2, 3)
      glow(32, 25, 22, gold, 0.6)
    },
  ),
  // Smoke goes to the hearth as well, if one knocks at the wrong end.
  fuss(
    56,
    59,
    41,
    80,
    [4, 0, 64, 40],
    {
      word: 'knock',
      out: 4,
      lasts: 2.6,
      sounds: [['stone'], ['puff', 0.3, { volume: 0.6 }], ['cough', 1.4, { volume: 0.4 }]],
    },
    ({ d }, { age, w }) => {
      // prettier-ignore
      for (let n = 0; n < 6; n++) {
      const u = age - 0.25 - n * 0.16
      if (u < 0 || u > 1.6) continue
      const r = 2 + R(u * 4)
      d(u < 0.8 ? dim[3] : dim[2], w / 2 + 8 * sin(n * 2 + u * 2) - r, 70 + u * 20 - r, 2 * r, 2 * r - 1)
    }
    },
  ),
]
