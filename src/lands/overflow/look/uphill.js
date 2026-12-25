import { emit } from '../../../lighting/lights.js'
import { decor, still } from '../../kit/paint/decor.js'

// What stands on the hillside, and what lies behind it.
const ink = '#0e1530'
const R = Math.round
const leaf = ['#1d3b4d', '#2f5f6b', '#4f8a80', '#8fc09a']

/** An evening of its own: it gets lighter towards the bottom, where there is a sea. */
export function evening(b, w, h) {
  const bands = ['#1b2b52', '#233a63', '#2d4b73', '#3b6083', '#517891', '#7494a0', '#a3b3ae', '#d6cfb4']
  const sea = h - 236
  const deep = (sea - 60) / bands.length
  bands.forEach((tone, n) => {
    const y = R(n * deep)
    b.d(tone, 0, y, w, R(deep) + 2)
    if (n) for (let u = 0; u < w; u += 4) b.d(bands[n - 1], u, y + R(3 * Math.sin(u * 0.05 + n)), 2, 2)
  })
  b.d(bands.at(-1), 0, sea - 62, w, 64)
  // A low sun that is nearly in the water, and far islands.
  b.disk('#fff3d6', 92, sea - 12, 17)
  for (const [x, wide, high, tone] of /** @type {[number, number, number, string][]} */ ([
    [210, 90, 26, '#8b9ca6'],
    [320, 70, 40, '#7488a0'],
    [18, 50, 15, '#8b9ca6'],
  ]))
    for (let v = 0; v < high; v++)
      b.d(tone, x - (wide * v) / high / 1.6, sea - high + v, (wide * v * 1.25) / high, 1)
  ;['#5a8794', '#4a7586', '#3b6379', '#2f526b', '#26445d', '#1d3750'].forEach((tone, n) =>
    b.d(tone, 0, sea + n * 40, w, 42),
  )
  for (let n = 0; n < 46; n++) {
    const v = (n * n * 0.11) | 0
    const near = n < 16
    b.d(
      near ? '#fff3d6' : '#7fb0b4',
      near ? 92 - 12 + ((n * 7) % 22) : (n * 71) % w,
      sea + 3 + v,
      5 + (n % 5) * 3,
      1,
    )
  }
  // Clouds, long and thin.
  for (let n = 0; n < 15; n++) {
    const [x, y, long] = [(n * 97) % w, 40 + n * 38, 40 + ((n * 31) % 70)]
    b.d(bands[Math.min(7, ((y / deep) | 0) + 1)], x - long / 2, y, long, 3)
    b.d(bands[Math.min(7, ((y / deep) | 0) + 1)], x - long / 3, y - 3, long / 2, 3)
  }
}

export const pine = (high) => ({
  kind: decor({
    w: R(high * 0.7),
    h: high + 4,
    layer: -3,
    paint(b, w, h) {
      const x = w / 2
      b.d(ink, x - 4, h - 16, 8, 16)
      b.d('#694c5c', x - 3, h - 16, 5, 16)
      b.d('#b48f86', x - 3, h - 16, 1, 16)
      for (let j = 0; j < 5; j++) {
        const top = 3 + j * high * 0.155
        const deep = high * 0.27
        for (let v = 0; v < deep; v++) {
          const half = R((v / deep) * (0.12 + j * 0.052) * high) + 1
          const y = R(top + v)
          b.d(ink, x - half - 1, y, 2 * half + 3, 1)
          b.d(leaf[1], x - half, y, 2 * half + 1, 1)
          b.d(leaf[2], x - half, y, half, 1)
          if (v % 5 === 2) b.d(leaf[3], x - half, y, 3, 1)
          if (v > deep - 3) b.d(leaf[0], x - half, y, 2 * half + 1, 1)
        }
      }
    },
  }),
  w: 30,
  h: high,
})

/** An apple tree. `swing` hangs a board from its bough. */
export const apple = ({ swing = false, ...more } = {}) => ({
  kind: decor({
    w: 92,
    h: 104,
    layer: -3,
    paint(b, w, h) {
      const x = 40
      for (let v = 0; v < 58; v++) {
        const u = x + R(3 * Math.sin(v * 0.07))
        const wide = v > 50 ? 6 + (v - 50) : 7
        b.d(ink, u - wide / 2 - 1, h - 58 + v, wide + 2, 1)
        b.d('#694c5c', u - wide / 2, h - 58 + v, wide, 1)
        b.d('#b48f86', u - wide / 2, h - 58 + v, 2, 1)
      }
      b.line(ink, x, h - 52, 82, h - 62, 5)
      b.line('#8a6a6e', x, h - 51, 82, h - 61, 3)
      const crowns = [
        [22, 48, 20, 14],
        [40, 28, 24, 18],
        [62, 34, 22, 15],
        [34, 44, 26, 15],
        [74, 44, 14, 10],
      ]
      for (const [u, v, r, k] of crowns) b.disk(ink, u, v, r + 1, k + 1)
      for (const [u, v, r, k] of crowns) b.disk(leaf[1], u, v, r, k)
      for (const [u, v, r, k] of crowns) b.disk(leaf[2], u - 2, v - 3, r - 4, k - 5)
      for (let n = 0; n < 44; n++) {
        const [u, v] = [6 + ((n * 37) % 76), 14 + ((n * 23) % 40)]
        if (crowns.some(([a, c, r, k]) => ((u - a) / r) ** 2 + ((v - c) / k) ** 2 < 0.7))
          b.d(n % 3 ? leaf[3] : leaf[0], u, v, 3, 1)
      }
      for (const [u, v] of [
        [18, 52],
        [31, 38],
        [49, 24],
        [58, 42],
        [70, 34],
        [44, 50],
      ]) {
        b.d(ink, u - 1, v - 1, 5, 5)
        b.d('#ff8a66', u, v, 3, 3)
        b.d('#fff3bb', u, v, 1, 1)
      }
    },
    live(it, b, w, t) {
      if (!swing) return
      const a = w.reduced ? 0.06 : 0.16 * Math.sin(t * 1.5)
      const [x, y] = [it.x + 30, it.y - 59]
      const long = 44
      for (const u of [-6, 6])
        b.line('#c9a08a', x + u, y, x + u + long * Math.sin(a), y + long * Math.cos(a), 1)
      const [u, v] = [x + long * Math.sin(a), y + long * Math.cos(a)]
      b.d(ink, u - 10, v - 1, 20, 5)
      b.d('#b48f86', u - 9, v, 18, 3)
      b.d('#fff3d6', u - 9, v, 18, 1)
    },
  }),
  w: 60,
  h: 104,
  ...more,
})

const room = still(128, 96, (b, w, h) => {
  // Papered by somebody who liked the evening.
  b.d('#4d3c57', 0, 0, w, h)
  for (let u = 4; u < w; u += 12) {
    b.d('#574361', u, 0, 5, h)
    for (let v = 6 + (u % 24 ? 0 : 9); v < h - 22; v += 18) b.d('#6b5164', u + 1, v, 3, 3)
  }
  b.d('#3f3350', 0, h - 18, w, 18)
  b.d('#8a6a6e', 0, h - 19, w, 2)
  b.d('#3a2d49', 0, 0, w, 5)
  // A window at the back with the same evening in it, a table, a shelf with cups.
  b.d(ink, 14, 14, 30, 30)
  b.d('#c9b3b8', 15, 15, 28, 28)
  b.d('#517891', 17, 17, 24, 13)
  b.d('#a3b3ae', 17, 26, 24, 8)
  b.d('#d6cfb4', 17, 33, 24, 7)
  b.d('#c9b3b8', 28, 16, 2, 26)
  b.d(ink, 12, 43, 34, 4)
  b.d('#fff3d6', 13, 43, 32, 1)
  b.d(ink, 58, 30, 44, 4)
  b.d('#b48f86', 58, 30, 44, 2)
  for (const [u, tone] of /** @type {[number, string][]} */ ([
    [62, '#8fc09a'],
    [72, '#fff3d6'],
    [82, '#ff8a66'],
    [92, '#a9bfd6'],
  ])) {
    b.d(ink, u, 21, 8, 9)
    b.d(tone, u + 1, 22, 6, 7)
    b.d(ink, u + 7, 23, 3, 4)
    b.d(tone, u + 7, 24, 2, 2)
  }
  // The table, with a cloth that nobody has straightened, and the stove under the kettle.
  b.d(ink, 10, h - 24, 40, 5)
  b.d('#c9a08a', 11, h - 23, 38, 3)
  b.d('#fff3d6', 14, h - 23, 24, 2)
  for (let v = 0; v < 7; v++) b.d('#e4d9c4', 14 + v, h - 21 + v, 18 - v * 2, 1)
  for (const u of [13, 44]) {
    b.d(ink, u, h - 19, 5, 19)
    b.d('#8a6a6e', u + 1, h - 19, 3, 19)
  }
  b.d(ink, 66, h - 26, 32, 26)
  b.d('#3a3656', 67, h - 25, 30, 24)
  b.d('#605878', 67, h - 25, 30, 3)
  b.d('#9f514b', 72, h - 16, 20, 10)
  b.d('#ffcc87', 74, h - 12, 16, 5)
  b.d(ink, 78, h - 16, 2, 10)
  b.d(ink, 85, h - 16, 2, 10)
  // The kettle.
  b.d(ink, 73, h - 40, 19, 14)
  b.d('#a9bfd6', 74, h - 39, 17, 12)
  b.d('#e4f0f5', 75, h - 39, 5, 9)
  b.line(ink, 91, h - 34, 97, h - 39, 3)
  b.line(ink, 75, h - 41, 79, h - 47, 2)
  b.line(ink, 79, h - 47, 87, h - 47, 2)
  b.line(ink, 87, h - 47, 90, h - 41, 2)
})

/** One room, kettle always just off the boil. Its lamp goes on when somebody comes near. */
export const kitchen = () => ({
  kind: {
    layer: -3,
    start: (it) => (it.lit = 0),
    step(it, w, dt) {
      const h = w.hero
      const near = Math.abs(h.x - it.x) < 150 && Math.abs(h.y - it.y) < 70
      if (near && !it.near) w.noise('switch', it.x, it.y - 70)
      it.near = near
      it.lit = Math.max(0, Math.min(1, it.lit + (near ? 4 : -0.7) * dt))
    },
    light: (it) => (it.lit > 0.3 ? { x: it.x, y: it.y - 62, radius: 110 } : null),
    paint(it, b, w, t) {
      room(b.ctx, it.x, it.y)
      const [x, y] = [R(it.x) - 2, R(it.y) - 94]
      b.d(ink, x, y, 1, 22)
      b.d(ink, x - 7, y + 22, 15, 7)
      b.d(it.lit > 0.3 ? '#ffcc87' : '#605878', x - 6, y + 23, 13, 5)
      if (it.lit > 0.3) b.d('#fff3bb', x - 3, y + 29, 7, 3)
      if (it.lit) emit(b.ctx, x, y + 34, 120, '#ffcc87', it.lit)
      emit(b.ctx, it.x + 26, it.y - 12, 34, '#ffcc87', 0.6)
      for (let n = 0; n < 4; n++) {
        const up = w.reduced ? n / 4 : (t * 0.35 + n / 4) % 1
        b.d(
          up < 0.6 ? '#c4c9d8' : '#8f86a8',
          it.x + 42 + 4 * Math.sin(up * 5 + n),
          it.y - 42 - up * 26,
          3,
          2,
        )
      }
    },
  },
  w: 128,
  h: 96,
})

export const pump = () => ({
  kind: decor({
    w: 44,
    h: 48,
    layer: -2,
    paint(b, w, h) {
      b.d(ink, 14, 6, 13, h - 6)
      b.d('#9f514b', 15, 7, 11, h - 8)
      b.d('#ff8a66', 15, 7, 3, h - 8)
      b.d(ink, 12, 4, 17, 5)
      b.d('#c9a08a', 13, 5, 15, 3)
      b.line(ink, 21, 5, 40, 18, 5)
      b.line('#c9a08a', 21, 6, 39, 18, 2)
      b.d(ink, 3, 20, 13, 7)
      b.d('#9f514b', 4, 21, 12, 5)
      b.d(ink, 3, 24, 5, 6)
      b.d(ink, 11, h - 5, 19, 5)
      b.d('#605878', 12, h - 4, 17, 3)
    },
    live(it, b, w, t) {
      const drop = w.reduced ? 0.4 : (t * 0.7) % 1
      b.d('#a5f3ee', it.x - 17, it.y - 18 + 17 * drop * drop, 2, 3)
    },
  }),
  w: 30,
  h: 48,
})

export const dinghy = () => ({
  kind: decor({
    w: 96,
    h: 34,
    layer: -2,
    paint(b, w, h) {
      for (let v = 0; v < 18; v++) {
        const inset = R(v * v * 0.055)
        b.d(ink, 4 + inset, h - 19 + v, w - 8 - inset * 2, 1)
        if (v < 16)
          b.d(
            v < 3 ? '#fff3d6' : v % 6 === 5 ? '#694c5c' : '#b06a5e',
            6 + inset,
            h - 18 + v,
            w - 12 - inset * 2,
            1,
          )
      }
      b.d(ink, 26, h - 23, 24, 5)
      b.d('#b48f86', 27, h - 22, 22, 3)
      b.line(ink, 58, h - 18, 90, h - 33, 4)
      b.line('#c9a08a', 58, h - 17, 90, h - 32, 2)
    },
  }),
  w: 80,
  h: 20,
})

/** A bench under a lamp, in a hollow of the hill where one keeps dry. */
export const bench = () => ({
  kind: {
    ...decor({
      w: 80,
      h: 62,
      layer: -2,
      light: { x: 26, y: -52, radius: 66, color: '#ffcc87', power: 0.8 },
      paint(b, w, h) {
        b.d(ink, 8, h - 17, 44, 5)
        b.d('#b48f86', 9, h - 16, 42, 3)
        b.d('#fff3d6', 9, h - 16, 42, 1)
        b.d(ink, 8, h - 31, 44, 5)
        b.d('#8a6a6e', 9, h - 30, 42, 3)
        for (const u of [12, 44]) {
          b.d(ink, u, h - 31, 4, 31)
          b.d('#8a6a6e', u + 1, h - 30, 2, 30)
        }
        b.d(ink, 64, 12, 5, h - 12)
        b.d('#605878', 65, 12, 2, h - 12)
        b.d(ink, 59, 2, 15, 13)
        b.d('#ffcc87', 61, 4, 11, 9)
        b.d('#fff3bb', 63, 5, 6, 6)
        // Somebody has left a hat on it.
        b.d(ink, 18, h - 21, 16, 4)
        b.d('#4f7fd0', 21, h - 25, 10, 5)
        b.d(ink, 21, h - 22, 10, 1)
      },
    }),
  },
  w: 48,
  h: 30,
})
