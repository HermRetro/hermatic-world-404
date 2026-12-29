import { gold } from '@hermretro/hermatic-engine/rendering/batch'
import { speck } from '../../../kit/paint/raster.js'
import { fuss } from '../../parts/fuss.js'
import { brass, ink, iron, lying, wood } from '../piece.js'

// What the school, the gate, the post office, the theatre and the bath do when they are touched.
const R = Math.round
const { sin, cos } = Math

export const town = [
  // ---- the school, whose down is to the right

  // It goes for four ticks and thinks better of it.
  fuss(
    146,
    151,
    10,
    32,
    [6, 3, 28, 22],
    {
      word: 'wind', reach:6,
      dy: 5,
      lasts: 3,
      sounds: [
        ['key-ratchet'],
        ['tick', 0.7],
        ['tock', 1.2],
        ['tick', 1.7],
        ['tock', 2.2],
        ['settle', 2.9, { volume: 0.5 }],
      ],
    },
    (b, { age, w }) => {
      // prettier-ignore
      const d = lying(b, w, 'right')
      const lean = age > 0.6 && age < 2.8 ? R(3 * sin((age - 0.7) * 6.283)) : 0
      d('#1c1a38', 10, 24, 8, 32)
      d(brass[2], 14 + lean, 26, 1, 26)
      d(brass[4], 12 + lean, 24, 5, 5)
      const [u, v] = [14, w - 15]
      const a = age < 2.8 ? 1.1 + R(age * 2) * 0.5 : 1.1
      for (let i = 0; i < 6; i++) d('#b8645f', R(u + i * sin(a)), R(v + i * cos(a)), 1, 1)
    },
  ),
  // It is locked. Somebody inside is glad of the company.
  fuss(
    148,
    151,
    14,
    48,
    [24, 8, 25, 18],
    {
      word: 'knock', reach:5,
      dy: 5,
      lasts: 2.8,
      sounds: [
        ['iron', 0, { volume: 0.5 }],
        ['behind:knock', 0.9],
        ['behind:knock', 1.1],
        ['behind:knock', 1.5],
      ],
    },
    (b, { age, w }) => {
      // prettier-ignore
      const d = lying(b, w, 'right')
      const beat = age > 0.9 && age % 0.3 < 0.12 ? 1 : 0
      d(iron[4], 22, 26 + beat * 2, 1, 5)
      if (age > 1.2) for (let v = w - 18; v < w - 8; v += 3) d('#ffe29c', 5 + (R(age * 2) % 3), v, 2, 1)
    },
  ),
  // A plane that was confiscated.
  fuss(
    138,
    143,
    10,
    32,
    [2, 2, 18, 24],
    { word: 'open', reach:5, lasts: 2.8, sounds: [['slide'], ['paper', 0.3], ['whoosh', 0.4, { volume: 0.25 }]] },
    ({ d }, { k, age }) => {
      // prettier-ignore
      const out = R(5 * k)
      d(ink, 4, 9, 23, 8 + out)
      d('#2b1c36', 5, 10, 21, out)
      d(wood[1], 5, 10 + out, 21, 6)
      d(wood[4], 13, 12 + out, 5, 1)
      if (age < 0.3) return
      const s = age - 0.3
      const [x, y] = [R(16 - s * 62), R(4 - 24 * sin(s * 2.1) + s * 6)]
      for (let i = 0; i < 9; i++) d(i < 7 ? '#fbeadb' : '#a9a0bd', x + i, y - (i >> 2), 1, 1 + (i >> 1))
    },
  ),
  // One book in, another one out.
  fuss(
    146,
    151,
    8,
    48,
    [34, 25, 34, 22],
    { word: 'push', reach:6, lasts: 1.8, sounds: [['book-slide'], ['thud', 0.8, { volume: 0.4 }]] },
    ({ d }, { k, n, w, h }) => {
      // prettier-ignore
      const shelf = (n * 2) % 5
      const x = w - 1 - (shelf * 19 + 18) - R(9 * k)
      const y = h - 14 - 6 * (n % 2)
      d(ink, x - 1, y - 1, 15, 6)
      d(['#b8645f', '#5f7478', '#e0a052'][n % 3], x, y, 13, 4)
      d('#fbeadb', x + 11, y, 1, 4)
      for (let i = 0; i < 4; i++) d('#6c628a', x - 3 - i * 2, y + 5 + R(speck(i, n, 4) * 5 * k), 1, 1)
    },
  ),

  // ---- the post office

  // The skylight looks out on earth. Whoever is out there wipes a hole into the dust and looks in.
  fuss(
    110,
    113,
    30,
    64,
    [6, 6, 52, 58],
    {
      word: 'knock',
      lasts: 3.4,
      sounds: [['glass-tap'], ['glass-tap', 0.9, { volume: 0.4 }], ['glass-tap', 1.15, { volume: 0.4 }]],
    },
    ({ d, disk }, { age, k, w }) => {
      // prettier-ignore
      if (age < 0.8) return
      const x = w / 2 + 11
      const r = R(9 * Math.min(1, (age - 0.8) * 2.4) * k)
      if (r < 3) return
      disk('#15122a', x, 21, r)
      const u = x + R(3 * sin(age * 2.2))
      if (age % 1.7 < 0.16) return
      disk('#fbeadb', u, 21, Math.min(5, r - 2))
      disk('#3f8a8a', u, 21, Math.min(3, r - 3))
      d('#15122a', u - 1, 20, 2, 3)
    },
  ),

  // ---- the theatre

  // Gold leaf comes off, and up there one pair of hands claps for it.
  fuss(
    122,
    129,
    36,
    112,
    [110, 74, 16, 36],
    {
      word: 'touch',
      lasts: 2.4,
      sounds: [
        ['settle'],
        ['clap', 0.9, { volume: 0.5 }],
        ['clap', 1.2, { volume: 0.5 }],
        ['clap', 1.5, { volume: 0.5 }],
      ],
    },
    ({ d }, { age, w, h }) => {
      // prettier-ignore
      for (let n = 0; n < 9; n++) {
      const v = age * (26 + 20 * speck(n, 1, 6)) + 30
      if (v < h - 2) d(R(age * 6 + n) % 3 ? '#e0a052' : '#ffe29c', w - 16 + 18 * speck(n, 2, 6) + 3 * sin(age * 4 + n), v, 2, 1) // prettier-ignore
    }
      if (age < 0.9) return
      const apart = R(2 + 2 * cos((age - 0.9) * 21))
      for (const s of [-1, 1]) {
        d(ink, 60 + s * (apart + 2) - 2, 0, 4, 6)
        d('#cfc5d2', 60 + s * (apart + 2) - 1, 1, 2, 4)
      }
    },
  ),

  // ---- the bath

  // Occupied, by a pair of feet.
  fuss(
    36,
    40,
    46,
    44,
    [2, 6, 28, 38],
    {
      word: 'knock',
      lasts: 2.6,
      sounds: [['wood'], ['hiccup', 0.6, { volume: 0.5 }], ['splash', 1.2, { volume: 0.3 }]],
    },
    ({ d }, { age, k, h }) => {
      // prettier-ignore
      const up = age < 1.2 ? R(2 * Math.abs(sin(age * 9))) : 9
      for (const u of [10, 17]) if (up < 9) d('#f0c4a0', u, h - 4 - up, 5, 3)
      if (age > 1.2)
        for (let n = 0; n < 5; n++) d('#a9d3d8', 6 + n * 5, h - 3 - R((age * 14 + n * 5) % 6), 2, 1)
      d(ink, 26, 26 + R(k), 2, 4)
    },
  ),
  // Vacant, but it is deep.
  fuss(
    36,
    40,
    46,
    44,
    [36, 6, 28, 38],
    {
      word: 'open',
      lasts: 3,
      brisk: 3,
      sounds: [
        ['door', 0, { volume: 0.5 }],
        ['bubble', 0.6],
        ['bubble', 1.5],
        ['door', 3, { volume: 0.4 }],
      ],
    },
    ({ d }, { k, age, h, glow }) => {
      // prettier-ignore
      const open = R(21 * k)
      d('#173a5c', 34, 5, 29, h - 5)
      d('#1f5272', 34, 5, 29, 12)
      for (let n = 0; n < 4; n++)
        d('#a9d3d8', 40 + n * 5 + R(sin(age * 3 + n)), h - 4 - R((age * 16 + n * 11) % 32), 2, 2)
      const x = 70 - R(age * 15)
      if (x > 34 && x < 54) {
        d('#ed965b', x, 22, 8, 4)
        d('#ed965b', x + 8, 20, 2, 8)
        d(ink, x + 1, 23, 1, 1)
      }
      for (let x1 = 0; x1 < 29 - open; x1++)
        d(Math.floor(x1 / 5) % 2 ? '#46587c' : '#8d9fb0', 34 + x1, 5, 1, h - 5)
      d(ink, 34 + 29 - open, 5, 1, h - 5)
      glow(48, 24, 34, gold, 0.25 * k)
    },
  ),
]
