// The Overflow, the Underside, the Seam, the Still and the Unfinished: what nobody finds without looking.
import { bands, dots, hoop, passing, ridge, wide } from './strokes.js'
import { speck } from '../../../../kit/paint/raster.js'

const S = Math.sin
const R = Math.round

const signs = [
  ['###', '#.#', '###', '#.#'],
  ['#..', '#..', '#..', '###'],
  ['###', '.#.', '.#.', '.#.'],
  ['#.#', '##.', '#.#', '#.#'],
  ['.##', '#..', '#..', '.##'],
]
const sign = (b, tone, n, u, v) =>
  signs[n % signs.length].forEach((row, y) =>
    [...row].forEach((one, x) => one === '#' && b.d(tone, u + x, v + y, 1, 1)),
  )

// Where everything comes down that did not fit: a hill of letters, and more of them on their way.
const overflow = {
  seat: [22, 33],
  side: 1,
  sound: 'plip',
  still(b) {
    bands(b, [
      ['#2b2a4d', 0],
      ['#41335f', 12],
      ['#5d4a78', 22],
      ['#6f5a86', 30],
    ])
    for (const u of [30, 47]) b.d('#605878', u, 0, 11, 34)
    // A clock and a house, both too large and too far off.
    hoop(b, '#3a3656', 56, 17, 11, 2)
    b.line('#3a3656', 57, 18, 57, 10, 2)
    b.line('#3a3656', 57, 18, 63, 15, 2)
    ridge(b, '#3d4f7c', (u) => 32 + 2 * S(u * 0.12))
    const heap = (u) => 33 + ((u - 22) / 12) ** 2 * 0.8
    ridge(b, '#694459', heap, { until: 52 })
    for (let n = 0; n < 34; n++) {
      const u = (n * 11) % 50
      const v = Math.ceil(heap(u + 1)) + 1 + ((n * 3) % 8)
      sign(b, ['#9f514b', '#c9a08a', '#ffcc87', '#c57351'][n % 4], n, u, v)
    }
    ridge(b, '#1b3a63', () => 41, { from: 48, edge: '#a5f3ee' })
  },
  live(p, t) {
    for (let n = 0; n < 6; n++) {
      const v = R((t * (5 + n) + n * 13) % 60) - 6
      const u = 31 + ((n * 19) % 44)
      if (v < 38) sign(p, n % 2 ? '#fff3bb' : '#c9a08a', n, u + R(S(t + n)), v)
    }
    p.d('#5fb7c6', 52 + R((t * 2) % 20), 44, 7, 1)
  },
}

// The moon rises under the water here, and the woods hang.
const underside = {
  seat: [56, 34],
  side: -1,
  sound: 'whale',
  still(b) {
    bands(b, [
      ['#1f3560', 0],
      ['#131d44', 9],
      ['#41234b', 17],
      ['#8a4650', 22],
      ['#c57351', 25],
    ])
    b.disk('#ffb07a', 20, 10, 13)
    b.disk('#ffcc87', 20, 9, 11)
    for (const [u, v] of [
      [14, 6],
      [24, 12],
      [18, 15],
    ])
      b.d('#dd8160', u, v, 3, 1)
    // Pines, growing down.
    for (const [u, h] of [
      [39, 14],
      [48, 20],
      [60, 16],
      [71, 22],
    ]) {
      b.d('#2a5a63', u, 0, 1, h)
      for (let n = 0; n < h - 2; n++)
        b.d(n % 5 < 2 ? '#b34a5f' : '#7a3357', u - ((h - n) >> 2), n, 1 + 2 * ((h - n) >> 2), 1)
    }
    b.d('#4a2140', 0, 27, wide, 21)
    ridge(
      b,
      '#1b6670',
      (u) => 34 + 3 * Math.max(0, S((u - 40) * 0.08) < 0 ? 2 : 0) + (u < 44 ? (44 - u) * 0.7 : 0),
      {
        from: 34,
        edge: '#a0e3c8',
      },
    )
    for (let n = 0; n < 14; n++) b.d('#12424f', 44 + ((n * 13) % 36), 38 + ((n * 5) % 9), 3, 1)
  },
  live(p, t) {
    p.d('#fff3bb', 0, 27, 44, 1)
    // Under it the moon once more, in slices that slip.
    for (let n = 0; n < 9; n++) {
      const half = R(12 * Math.sqrt(1 - (n / 9.5) ** 2))
      p.d(n % 2 ? '#dd8160' : '#a9545a', 20 - half + R(1.5 * S(t * 1.2 + n)), 29 + n * 2, 2 * half, 1)
    }
    // Somebody small goes home along the shore, on the under side of it.
    const way = passing(t, 19, 12)
    if (way !== null) p.d('#ffcc87', R(2 + way * 36), 25, 2, 2)
  },
}

// A room of books, half of it under water.
const seam = {
  seat: [20, 38],
  side: 1,
  sound: 'copy',
  still(b) {
    b.d('#2a1c2e', 0, 0, wide, 48)
    const spines = ['#9f514b', '#c57351', '#694459', '#4d6a5c', '#8a7a52', '#73463f']
    for (const [v, h] of [
      [1, 11],
      [14, 11],
      [27, 11],
    ]) {
      for (let u = 1; u < 80;) {
        const n = Math.floor(speck(u, v, 5) * 6)
        const [w, high] = [2 + (n % 2), h - 1 - Math.floor(speck(u, v, 6) * 4)]
        if (u % 27 > 2) {
          b.d(spines[n], u, v + h - high, w, high)
          b.d('#2a1c2e', u + w - 1, v + h - high, 1, high)
          if (n > 3) b.d('#ffcc87', u, v + h - high + 2, w - 1, 1)
        }
        u += w
      }
      b.d('#73463f', 0, v + h, wide, 2)
      b.d('#d6a066', 0, v + h, wide, 1)
    }
    for (const u of [0, 27, 54, 78]) b.d('#4a2f3a', u, 0, 2, 40)
    b.d('#4a2f3a', 0, 38, wide, 10)
    b.d('#d6a066', 0, 38, wide, 1)
    // The lamp with the green shade.
    b.d('#d6a066', 9, 26, 1, 12)
    b.d('#1f6656', 5, 22, 9, 4)
    b.d('#3f8f6a', 6, 22, 7, 1)
    b.d('#fff3bb', 6, 26, 7, 1)
  },
  live(p, t) {
    // One book comes out by itself, thinks, and goes back.
    const u = t % 12
    const out = u < 1.5 ? u / 1.5 : u < 5 ? 1 : u < 6.5 ? (6.5 - u) / 1.5 : 0
    if (out) {
      const x = 37
      p.d('#2a1c2e', x, 28, 4, 10)
      p.d('#c57351', x, 28 - R(out * 5), 4, 10)
      p.d('#fff3bb', x + 1, 29 - R(out * 5), 2, 1)
    }
    // The other half of the year stands behind the glass, with its line of light.
    const v = 20 + R(S(t * 0.7))
    p.d('#2f7f97', 56, v, 22, 1)
    p.d('#b7e3d0', 58 + R((t * 2) % 14), v, 5, 1)
    for (let n = 0; n < 3; n++) p.d('#7f9aa0', 60 + n * 6, 38 - (R(t * 3 + n * 7) % 17), 1, 1)
    dots(p, '#a8714f', [
      [14 + R(2 * S(t * 0.4)), 30],
      [11, 33 - R((t * 0.5) % 5)],
      [17, 28],
    ])
  },
}

// Nothing has moved here for a very long time.
const still = {
  seat: [24, 32],
  side: 1,
  sound: 'sand',
  still(b) {
    bands(b, [
      ['#5e5470', 0],
      ['#7a6278', 7],
      ['#96747a', 14],
      ['#c99e78', 22],
      ['#d9b288', 30],
    ])
    for (const [u, w, top] of [
      [40, 7, 5],
      [56, 9, 0],
      [73, 6, 12],
    ]) {
      b.d('#7e6258', u, top, w, 36 - top)
      b.d('#a8857a', u, top, 2, 36 - top)
      if (top) b.d('#7e6258', u - 1, top - 1, w + 2, 2)
      for (let v = top + 4; v < 32; v += 5)
        for (let k = 2; k < w - 1; k += 3) b.d('#fff3bb', u + k, v, 1, 2)
    }
    // Lightning, which has been standing there since the evening it struck.
    for (const [x, y, X, Y] of [
      [33, 0, 30, 9],
      [30, 9, 35, 12],
      [35, 12, 31, 24],
    ])
      b.line('#d8eef0', x, y, X, Y)
    ridge(b, '#75636a', (u) => 36 + 2 * S(u * 0.07 + 1), { edge: '#a8937f' })
    b.d('#47405a', 14, 32, 18, 16)
    b.d('#75636a', 14, 34, 3, 12)
    b.d('#f1e6c8', 13, 32, 20, 1)
    b.d('#8f4d49', 17, 25, 1, 7)
    b.disk('#e6c28a', 17, 22, 3)
    b.d('#5a3142', 17, 20, 1, 3)
    b.d('#5a3142', 18, 22, 2, 1)
  },
  live(p, t) {
    // Only this grain, and even it takes its time.
    const v = R((t * 1.5) % 30)
    p.d('#fff3bb', 49, 6 + v, 1, 1)
    p.d('#e9c98f', 47, 37, 5, 1)
    p.d('#fff3bb', 49, 36, 1, 1)
  },
}

const plan = [
  [42, 33, 74, 33],
  [74, 33, 74, 25],
  [74, 25, 58, 14],
  [58, 14, 42, 25],
  [42, 25, 42, 33],
  [54, 33, 54, 26],
  [54, 26, 60, 26],
  [60, 26, 60, 33],
]
/** @param {number[]} line */
const lengthOf = ([x, y, X, Y]) => Math.max(Math.abs(X - x), Math.abs(Y - y))
const whole = plan.reduce((sum, one) => sum + lengthOf(one), 0)
// A house that is a drawing first. Every evening somebody goes over the lines again.
const unfinished = {
  seat: [22, 33],
  side: 1,
  sound: 'chalk',
  still(b) {
    b.d('#1b3566', 0, 0, wide, 48)
    for (let u = 0; u < 80; u += 8) b.d('#234a83', u, 0, 1, 48)
    for (let v = 2; v < 48; v += 8) b.d('#234a83', 0, v, wide, 1)
    hoop(b, '#6fa4d8', 13, 10, 4)
    for (let n = 0; n < 8; n++) {
      const a = (n * Math.PI) / 4
      b.line(
        '#6fa4d8',
        R(13 + 6 * Math.cos(a)),
        R(10 + 6 * Math.sin(a)),
        R(13 + 8 * Math.cos(a)),
        R(10 + 8 * Math.sin(a)),
      )
    }
    for (const one of plan) b.line('#2f649c', ...one)
    b.d('#14234a', 0, 33, 32, 15)
    b.d('#14234a', 32, 38, 48, 10)
    for (let n = 0; n < 22; n++) {
      const [u, v] = [(n * 23) % 80, 35 + ((n * 7) % 12)]
      if (u < 26 || v > 39) b.d(['#2a4478', '#6f8fb8', '#1b2850'][n % 3], u, v, 5, 3)
    }
    b.d('#fff3bb', 0, 33, 32, 1)
    b.d('#fff3bb', 32, 38, 48, 1)
  },
  live(p, t) {
    let ink = Math.min(1, (t % 16) / 11) * whole
    let tip = null
    for (const one of plan) {
      if (ink <= 0) break
      const [x, y, X, Y] = one
      const part = Math.min(1, ink / lengthOf(one))
      tip = [R(x + (X - x) * part), R(y + (Y - y) * part)]
      p.line('#dfeeff', x, y, ...tip)
      ink -= lengthOf(one)
    }
    if (ink > 0) {
      // Done, and for a moment it is a house.
      p.d('#ffcc87', 55, 27, 5, 6)
      p.d('#ed965b', 66, 26, 4, 4)
    } else if (tip) p.line('#ffcc87', tip[0], tip[1], tip[0] + 3, tip[1] - 5)
  },
}

export const deep = { overflow, underside, seam, still, unfinished }
