import { warm } from '@hermretro/hermatic-engine/rendering/batch'
import { speck } from '../../../kit/paint/raster.js'
import { fuss } from '../../parts/fuss.js'
import { ink, lying, wood } from '../piece.js'

// What the houses of the top row do when they are touched. In each of them things fall to the floor of the house.
const R = Math.round
const { sin, cos, PI } = Math

const eyes = (d, x, y, wide = 5) => {
  for (const u of [-wide, wide]) d('#fff3bb', x + u - 1, y, 2, 2)
}

export const upstairs = [
  // ---- Number 11, on its head

  // Under the cloth somebody sits on the ceiling that was a floor, and would rather not be found.
  fuss(
    9,
    14,
    8,
    66,
    [20, 34, 56, 30],
    { word: 'lift', sounds: [['cloth'], ['hush', 0.7, { volume: 0.4 }]] },
    ({ d }, { k, age, w }) => {
      // prettier-ignore
      const mid = w >> 1
      const up = R(17 * k)
      d(ink, mid - 13, 33, 26, up)
      for (let u = -13; u < 13; u++) d(u % 5 ? '#a9a0bd' : '#6c628a', mid + u, 33 + up, 1, 3)
      if (up > 11 && age % 1.1 > 0.12) eyes(d, mid, 40)
    },
  ),

  // The springs of a bed that is glad to be of use. A feather goes up, which is down.
  fuss(
    17,
    20,
    15,
    32,
    [6, 4, 52, 24],
    { word: 'poke', lasts: 2.2, sounds: [['spring'], ['spring', 0.3, { volume: 0.4 }]] },
    ({ d }, { age, n, w }) => {
      // prettier-ignore
      const x = w / 2 + 14 * sin(n * 2)
      const push = R(6 * sin(age * 13) * Math.exp(-age * 2.4))
      d('#694459', x - 11, 16, 22, 6 + push)
      d('#a9a0bd', x - 11, 21 + push, 22, 1)
      const up = R(age * 17)
      d('#fbeadb', x + 9 * sin(age * 4), 26 - up, 5, 1)
      d('#cfc5d2', x + 9 * sin(age * 4) + 1, 27 - up, 3, 1)
    },
  ),
  // ---- Steep Street, whose down is to the left

  // The wheel goes round with nobody on it.
  fuss(
    82,
    83,
    18,
    50,
    [4, 0, 26, 48],
    {
      word: 'ring',
      lasts: 2.4,
      sounds: [
        ['handbell', 0, { note: 7 }],
        ['handbell', 0.16, { note: 7 }],
        ['ratchet', 0.3, { volume: 0.4 }],
      ],
    },
    (b, { age, w }) => {
      // prettier-ignore
      const d = lying(b, w, 'left')
      const turn = 9 * age - 1.6 * age * age
      for (const c of [10, 38])
        for (let n = 0; n < 5; n++)
          for (const r of [3, 5, 7])
            d('#cfc5d2', R(c + r * cos(turn + n * 1.2566)), R(10 + r * sin(turn + n * 1.2566)), 1, 1)
    },
  ),
  // It still has water, and the water still knows where the street is.
  fuss(
    82,
    83,
    7,
    20,
    [0, 0, 26, 19],
    { word: 'turn', lasts: 1.9, sounds: [['valve-creak'], ['pour', 0.2]] },
    (b, { k, age, w }) => {
      // prettier-ignore
      const d = lying(b, w, 'left')
      for (let n = 0; n < 14 * k; n++) {
        const u = n / 14
        const along = -1 - 20 * u
        d(n % 3 === R(age * 9) % 3 ? '#cfe6ee' : '#6fa0b4', along, 11 - 11 * u * u, 2, 2)
      }
      if (k > 0.8)
        for (let n = 0; n < 4; n++) d('#6fa0b4', -26 + n * 4 + R(speck(n, R(age * 8), 3) * 3), 0, 3, 1)
    },
  ),
  // Somebody sat here with a newspaper. It turns its own page.
  fuss(
    82,
    83,
    12,
    52,
    [0, 6, 26, 40],
    { word: 'touch', sounds: [['paper'], ['paper', 0.8, { volume: 0.4 }]] },
    (b, { k, age, w }) => {
      // prettier-ignore
      const d = lying(b, w, 'left')
      const wide = R(9 * k)
      d(ink, 24 - wide, 18, 2 * wide + 2, 13)
      d('#cfc5d2', 25 - wide, 19, wide * 2, 11)
      for (const v of [21, 24, 27]) d('#857a9f', 26 - wide, v, Math.max(0, wide - 3), 1)
      d('#6c628a', 25, 19, 1, 11)
      const leaf = R(wide * cos(Math.min(PI, age * 2.6)))
      d('#fbeadb', leaf > 0 ? 25 : 25 + leaf, 19, Math.abs(leaf), 11)
    },
  ),
  // A moth had taken the lantern for the moon and is a little ashamed.
  fuss(
    82,
    87,
    20,
    26,
    [40, 0, 40, 26],
    { word: 'knock', lasts: 3.4, sounds: [['glass-tap'], ['wings', 0.2, { volume: 0.4 }]] },
    ({ d }, { age, w }) => {
      // prettier-ignore
      const r = 7 + age * 8
      const x = R(w - 22 + r * cos(age * 5))
      const y = R(11 + 0.6 * r * sin(age * 6.5) - age * 6)
      const open = R(age * 14) % 2
      d(ink, x - 1 - 3 * open, y - 1, 4 + 6 * open, 4)
      d('#cfc5d2', x - 3 * open, y, 2 + 6 * open, 2)
    },
  ),

  // ---- Number 3

  // Behind the lower door it is a corridor.
  fuss(
    91,
    94,
    16,
    48,
    [36, 16, 26, 30],
    {
      word: 'open',
      lasts: 3,
      sounds: [
        ['door', 0, { volume: 0.4 }],
        ['behind:steps', 0.6],
        ['door', 3, { volume: 0.3 }],
      ],
    },
    ({ d }, { k, age, glow }) => {
      // prettier-ignore
      const open = R(22 * k)
      d(ink, 34, 21, 26, 17)
      for (let n = 0; n < 4; n++)
        d(
          ['#2b1c36', '#41234b', '#6d3945', '#c57351'][n],
          35 + n * 3,
          22 + n * 2,
          24 - n * 6,
          15 - n * 2,
        )
      const x = 44 + R(3 * sin(age * 3))
      if (age > 0.6) d(ink, x, 30, 2, 5)
      d(wood[1], 34, 21, 26 - open, 17)
      d(wood[4], 57 - open, 30, 1, 4)
      glow(46, 30, 24, warm, 0.6 * k)
    },
  ),
]
