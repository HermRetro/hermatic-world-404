import { gold, warm } from '@hermretro/hermatic-engine/rendering/batch'
import { fuss } from '../../parts/fuss.js'
import { brass, ink, wood } from '../piece.js'

// The Lower Lane and what is under it: kitchens, lamps, a bench, and doors that lie on each other.
const R = Math.round
const { sin } = Math

/** A lamp of the shop that remembers for a moment what it is for, and tells the next one. */
const burning =
  (u, v) =>
  ({ d }, { age, glow }) => {
    for (let n = 0; n < 4; n++) {
      const since = age - n * 0.35
      if (since < 0 || since > 1.5) continue
      const x = u + n * 15
      const y = v - 9 - (n % 2) * 3
      const small = since > 1.2 ? 1 : 2
      d('#ed965b', x - small, y - small, 2 * small + 1, 2 * small + 3)
      d('#fff3bb', x - (small >> 1), y, small, 2)
      glow(x, y, 26 + 6 * sin(since * 2.1), gold, since < 1.2 ? 0.9 : 0.4)
    }
  }
const lamps = { word: 'touch', lasts: 2.4, brisk: 20, sounds: [['snap', 0, { volume: 0.4 }], ['snap', 0.35, { volume: 0.3 }], ['snap', 0.7, { volume: 0.25 }], ['snap', 1.05, { volume: 0.2 }]] } // prettier-ignore

// What lies under a door that lies on other doors.
const places = {
  sea({ d }, age, long, high) {
    d('#4f86a8', 0, 0, long, high)
    d('#ffcc87', 0, 0, long, high >> 1)
    d('#fff3bb', long * 0.6, (high >> 1) - 3, 5, 3)
    for (let n = 0; n < 5; n++)
      d('#cfe6ee', (n * 13 + age * 9) % (long - 6), (high >> 1) + 2 + ((n * 3) % 5), 5, 1)
  },
  wood({ d }, age, long, high) {
    d('#2b4a58', 0, 0, long, high)
    for (let n = 0; n < 7; n++) d('#1c2f42', n * 8 + 2, 0, 3, high)
    for (let n = 0; n < 4; n++)
      d('#d8f0a0', (n * 17 + 5 * sin(age * 1.5 + n)) % long, 3 + ((n * 4) % 8), 1, 1)
  },
  snow({ d }, age, long, high) {
    d('#6c7bb0', 0, 0, long, high)
    d('#fbeadb', 0, high - 3, long, 3)
    for (let n = 0; n < 9; n++) d('#fbeadb', (n * 11) % long, (n * 5 + age * 7) % high, 1, 1)
  },
}
/** The uppermost door is lifted by a hand, and there is a place under it that belongs to it. */
const under =
  (place, name, out = 0) =>
  ({ d, ctx }, { k, age, w, glow }) => {
    // prettier-ignore
    const up = R(14 * k)
    if (up < 2) return
    const long = w - 6 - 2 * out
    ctx.save()
    ctx.beginPath()
    ctx.rect(3 + out, 2 - up, long, up)
    ctx.clip()
    ctx.translate(3 + out, 2 - up)
    places[place]({ d }, age, long, 14)
    ctx.restore()
    // The door over it, a little higher on the side she lifts.
    for (let x = 0; x < w; x += 4) {
      const v = R(-up - 3 + (x / w) * 2)
      d(ink, x, v - 1, 4, 6)
      d(name, x, v, 4, 4)
      d('#ffe9cf', x, v, 4, 1)
    }
    glow(w / 2, -up / 2, 40, place === 'sea' ? warm : gold, 0.5 * k)
  }

export const lane = [
  // Something looks over the rim of the bucket.
  fuss(
    83,
    84,
    49,
    96,
    [4, 74, 24, 22],
    {
      word: 'look',
      lasts: 2.2,
      sounds: [
        ['wood', 0, { volume: 0.4 }],
        ['frog', 0.4],
      ],
    },
    ({ d }, { k, age, h }) => {
      // prettier-ignore
      const up = R(7 * k)
      const x = 11
      d(ink, x, h - 15 - up, 11, up)
      d('#5f8a5f', x + 1, h - 14 - up, 9, Math.max(0, up - 1))
      d('#a9d3a0', x + 2, h - 14 - up, 7, 1)
      if (up > 4 && age % 1.1 > 0.12) for (const u of [2, 7]) d('#fff3bb', x + u, h - 13 - up, 2, 2)
    },
  ),

  // ---- Number 9

  // Plates that know their places. They change them.
  fuss(
    106,
    116,
    50,
    80,
    [2, 14, 38, 64],
    {
      word: 'open',
      lasts: 2,
      sounds: [['porcelain'], ['porcelain', 0.4, { volume: 0.5 }], ['porcelain', 0.9, { volume: 0.5 }]],
    },
    ({ d }, { age, n, h }) => {
      // prettier-ignore
      for (const v of [66, 50])
      for (let i = 0; i < 4; i++) {
        const hop = R(5 * Math.max(0, sin((age - i * 0.14) * 5)) * (age < 1.6 ? 1 : 0))
        const u = 6 + i * 8
        d(ink, u - 1, h - v - 9, 8, 9)
        d(['#a9a0bd', '#8d9fb0', '#cfc5d2', '#a9626a'][(i + n + (v > 60 ? 1 : 0)) % 4], u, h - v - 8 - hop, 6, 8)
        d('#6c628a', u + 2, h - v - 6 - hop, 2, 4)
      }
      d('#2b1c36', 5, h - 25, 15, 20)
      for (let i = 0; i < 3; i++) d('#a9626a', 7, h - 10 - i * 5, 11, 2)
    },
  ),
  // There is soup in it. There was soup in it on the evening of the fall.
  fuss(
    106,
    116,
    50,
    80,
    [132, 28, 34, 50],
    {
      word: 'lift',
      lasts: 2.2,
      sounds: [
        ['clank', 0, { volume: 0.5 }],
        ['bubble', 0.3],
        ['clank', 2.1, { volume: 0.4 }],
      ],
    },
    ({ d }, { k, age, w, h, glow }) => {
      // prettier-ignore
      const up = R(8 * k)
      d('#5a3546', w - 40, h - 43, 18, 3)
      d('#ed965b', w - 38, h - 42, 14, 1)
      d(ink, w - 41, h - 45 - up, 20, 4)
      d('#b8645f', w - 40, h - 44 - up, 18, 2)
      d(brass[4], w - 32, h - 47 - up, 3, 2)
      for (let n = 0; n < 5; n++) {
        const u = (age * 0.8 + n * 0.2) % 1
        d('#cfc5d2', w - 37 + n * 3 + 2 * sin(age * 3 + n), h - 46 - u * 24, 2, 2)
      }
      glow(w - 31, h - 42, 26, warm, 0.5 * k)
    },
  ),

  // ---- Number 10

  fuss(126, 132, 56, 164, [14, 120, 40, 42], { ...lamps, out: 2 }, burning(28, 163)),
  fuss(134, 141, 56, 116, [60, 76, 40, 38], { ...lamps, out: 2 }, burning(58, 115)),
  fuss(126, 132, 56, 164, [56, 72, 40, 40], { ...lamps, out: 2 }, burning(58, 115)),

  // ---- the inn

  // Twelve glasses, one of them from somewhere else.
  fuss(
    126,
    136,
    76,
    52,
    [40, 8, 90, 40],
    {
      word: 'tap',
      lasts: 2.6,
      sounds: Array.from({ length: 6 }, (_, i) => [
        'glass-note',
        i * 0.22,
        { note: [0, 2, 4, 5, 7, 1][i], volume: 0.5 },
      ]),
    },
    ({ d }, { age, w, h, glow }) => {
      // prettier-ignore
      for (let i = 0; i < 12; i++) {
      const since = age - i * 0.11
      const x = 14 + i * ((w - 30) / 11)
      d('#6c7096', x - 1, h - 37, 3, 4)
      d('#a9d3d8', x - 1, h - 38, 3, 1)
      if (since < 0 || since > 0.5) continue
      d(i === 11 ? '#ff8a7a' : '#fff3bb', x - 2, h - 40, 5, 1)
      glow(x, h - 38, 16, gold, 0.6)
    }
    },
  ),
  // On the hearth
  fuss(
    150,
    154,
    76,
    192,
    [6, 128, 68, 26],
    {
      word: 'touch',
      lasts: 2.4,
      sounds: [
        ['porcelain', 0, { volume: 0.5 }],
        ['purr', 0.5, { volume: 0.4 }],
      ],
    },
    ({ d }, { k, age, h, w }) => {
      // prettier-ignore
      // Among the jars on the shelf one has a tail.
      const x = w / 2 + 4
      d(ink, x, h - 63 - R(9 * k), 9, R(9 * k))
      d('#8a4a5b', x + 1, h - 62 - R(9 * k), 7, Math.max(0, R(9 * k) - 1))
      const tip = R(3 * sin(age * 5) * k)
      d('#c57351', x + 9, h - 65, 5, 2)
      d('#c57351', x + 13, h - 70, 2, 6)
      d('#c57351', x + 13 + (tip > 0 ? 1 : -1), h - 72 - (tip > 1 ? 1 : 0), 2, 3)
    },
  ),

  // ---- the store of doors

  fuss(128, 130, 94, 16, [4, -14, 40, 28], { word: 'lift', lasts: 2.8, brisk: 2.4, sounds: [['door', 0, { volume: 0.4 }], ['behind:gull', 0.6], ['door', 2.9, { volume: 0.4 }]] }, under('sea', '#8a4a5b')), // prettier-ignore
  fuss(151, 154, 96, 32, [6, -12, 50, 42], { word: 'lift', lasts: 2.8, brisk: 2.4, sounds: [['door', 0, { volume: 0.4 }], ['wind', 0.5, { volume: 0.4 }], ['door', 2.9, { volume: 0.4 }]] }, under('snow', '#4d5a78')), // prettier-ignore
  fuss(126, 130, 96, 32, [0, -2, 26, 32], { word: 'lift', lasts: 2.8, brisk: 2.4, sounds: [['door', 0, { volume: 0.4 }], ['behind:owl', 0.6], ['door', 2.9, { volume: 0.4 }]] }, under('wood', wood[2])), // prettier-ignore
]
