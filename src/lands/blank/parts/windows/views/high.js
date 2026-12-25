// The Clockwork, the Canopy, the Harbour and the Sleeper: what lies above the old road.
import { bands, dots, hoop, passing, ridge, wide } from './strokes.js'

const S = Math.sin
const R = Math.round

// A wheel in as few strokes as it needs. It turns a tooth at a time, like everything in there.
function wheel(p, tones, x, y, r, teeth, turn) {
  const [body, edge] = tones
  for (let n = 0; n < teeth; n++) {
    const a = ((n + turn) / teeth) * Math.PI * 2
    p.d(body, R(x + (r + 1) * Math.cos(a)) - 1, R(y + (r + 1) * Math.sin(a)) - 1, 3, 3)
  }
  hoop(p, body, x - 1, y - 1, r - 1, 3)
  for (let n = 0; n < 3; n++) {
    const a = ((n + turn / teeth) / 3) * Math.PI
    const [u, v] = [(r - 2) * Math.cos(a), (r - 2) * Math.sin(a)]
    p.line(body, R(x - u), R(y - v), R(x + u), R(y + v), 2)
  }
  p.disk(edge, x, y, 2)
}

// In the case of the great clock, before wheels as high as houses.
const clockwork = {
  seat: [60, 38],
  side: -1,
  sound: 'ratchet',
  still(b) {
    b.d('#4a3126', 0, 0, wide, 48)
    b.d('#5f3f2a', 0, 0, wide, 20)
    for (let n = 0; n < 5; n++) {
      const [u, h] = [n * 17 + 2, 7 + ((n * 5) % 9)]
      b.d('#33203a', u, 40 - h, 9, h + 8)
      b.d('#33203a', u + 3, 37 - h, 3, 3)
      b.d('#ffcc87', u + 2, 43 - h, 1, 2)
      b.d('#ffcc87', u + 6, 44 - h, 1, 2)
    }
    b.d('#2c1a34', 0, 0, wide, 3)
    b.d('#a85c50', 0, 3, wide, 2)
    b.d('#ffcc87', 0, 5, wide, 1)
    b.d('#6d3945', 48, 38, 32, 10)
    b.d('#ed965b', 48, 38, 32, 1)
    b.d('#4e2d3c', 48, 41, 32, 1)
    for (let u = 51; u < 80; u += 8) b.d('#ffcc87', u, 40, 1, 1)
  },
  live(p, t) {
    const step = Math.floor(t * 0.8) + Math.min(1, ((t * 0.8) % 1) * 6)
    wheel(p, ['#3a2235', '#a85c50'], 22, 27, 15, 16, step)
    wheel(p, ['#2c1a34', '#d07f4f'], 47, 14, 8, 9, -step)
    // The rod of the pendulum, with its bob far down.
    const lean = 9 * S(t * 1.1)
    p.line('#d07f4f', 66, 5, R(66 + lean), 30)
    p.disk('#ed965b', R(66 + lean), 30, 4)
    p.d('#fff3bb', R(64 + lean), 28, 2, 2)
  },
}

// On a hill that is not one: it breathes.
const canopy = {
  seat: [54, 34],
  side: -1,
  sound: 'leaves',
  still(b) {
    bands(b, [
      ['#1c1f45', 0],
      ['#262655', 9],
      ['#41335f', 18],
      ['#5d4766', 25],
    ])
    dots(b, '#fff3bb', [
      [7, 5],
      [21, 11],
      [33, 3],
      [45, 15],
      [71, 4],
      [76, 17],
    ])
    b.disk('#ffe5b4', 17, 26, 4)
    for (let u = -2; u < 82; u += 5) {
      const h = 7 + ((u * 7) % 6)
      for (let n = 0; n < h; n++) b.d('#23294d', u + 2 - (n >> 2), 32 - h + n, 1 + 2 * (n >> 2), 1)
    }
    b.d('#23294d', 0, 31, wide, 8)
  },
  live(p, t) {
    const rise = R(1.2 * S(t * 0.9))
    const top = (u) => 34 + rise * Math.min(1, u / 30) + R(1.6 * S(u * 0.07 + 1))
    ridge(p, '#2a1c33', top)
    for (let u = 0; u < 80; u++) {
      p.d('#3a7a55', u, top(u), 1, 2 + (u % 3 === 0 ? 1 : 0))
      if (u % 2) p.d('#6fa05c', u, top(u) - 1, 1, 1)
    }
    for (let v = 0; v < 2; v++)
      for (let u = 0; u < 11; u++) hoop(p, '#41234b', u * 8 + (v % 2) * 4, 40 + rise + v * 5, 3)
    // The tree on its back, full of apples.
    const y = top(34)
    p.d('#6d3945', 33, y - 16, 3, 17)
    p.d('#c57351', 33, y - 16, 1, 17)
    p.line('#6d3945', 35, y - 13, 42, y - 17, 2)
    for (const [u, v, r] of [
      [34, 22, 8],
      [44, 18, 6],
      [26, 17, 5],
    ]) {
      p.disk('#23564a', u, y - v + 1, r, 4)
      p.disk('#3a7a55', u, y - v, r - 1, 3)
      p.d('#6fa05c', u - r + 3, y - v - 3, r, 1)
    }
    dots(
      p,
      '#d9805a',
      [
        [30, y - 21],
        [36, y - 24],
        [40, y - 18],
        [46, y - 19],
        [25, y - 16],
      ],
      2,
      2,
    )
  },
}

// At the foot of the rock, over the clouds. The flags ask something.
const harbour = {
  seat: [56, 38],
  side: -1,
  sound: 'flap',
  still(b) {
    bands(b, [
      ['#1c3560', 0],
      ['#2b5b86', 12],
      ['#4d7aa0', 22],
      ['#8a8fb0', 29],
    ])
    for (const [u, v, r] of [
      [4, 36, 9],
      [17, 33, 8],
      [31, 36, 9],
      [44, 38, 7],
    ]) {
      b.disk('#aebbd0', u, v, r, 6)
      b.disk('#7e8bb3', u, v + 2, r, 6)
    }
    b.d('#53628f', 0, 40, 60, 8)
    // The stack of basalt, broken off in columns.
    for (let u = 60; u < 80; u += 4) {
      const top = 4 + ((u * 3) % 7)
      b.d('#2a3562', u, top, 4, 44)
      b.d('#3f4d7c', u, top, 1, 44)
      b.d('#1b2344', u + 3, top, 1, 44)
      b.d('#6b7ba6', u, top, 4, 1)
    }
    b.d('#9f514b', 40, 38, 40, 3)
    b.d('#ffcc87', 40, 38, 40, 1)
    for (const u of [43, 58]) b.d('#6d3945', u, 41, 2, 7)
    b.d('#8a5a4c', 44, 8, 1, 30)
  },
  live(p, t, w) {
    // What swims under the clouds at night comes by, once it has shown itself over there.
    const deep = w.found.has('on:harbour/whale') ? passing(t, 40, 14) : null
    if (deep !== null) {
      const x = R(-24 + deep * 90)
      p.disk('#33406f', x, 37, 14, 4)
      p.d('#fff3bb', x + 9, 36, 1, 1)
    }
    // A balloon on its way from pole to pole.
    const way = passing(t, 26, 18)
    if (way !== null) {
      const [x, y] = [R(38 - way * 44), R(17 + 2 * S(t * 0.6))]
      p.disk('#e17c50', x, y - 6, 5, 6)
      p.d('#ffcc87', x - 3, y - 10, 2, 7)
      p.d('#6d3945', x - 2, y + 3, 4, 3)
      p.d('#ffcc87', x - 2, y + 3, 4, 1)
    }
    ;['#e17c50', '#fff3bb', '#f39b57'].forEach((tone, k) => {
      for (let n = 0; n < 9; n++)
        p.d(tone, 43 - n, 9 + k * 7 + R(1.2 * S(t * 3 - n * 0.7)) + (n >> 2), 1, 5 - (n >> 1))
    })
  },
}

// A roof in the hills. The train comes past it, all its windows lit.
const sleeper = {
  seat: [24, 36],
  side: 1,
  sound: 'train',
  still(b) {
    bands(b, [
      ['#0e1530', 0],
      ['#151d42', 10],
      ['#1d2850', 20],
    ])
    dots(b, '#a9b6cf', [
      [6, 4],
      [15, 12],
      [27, 6],
      [38, 14],
      [47, 3],
      [59, 9],
      [70, 5],
    ])
    ridge(b, '#252c55', (u) => 26 - 7 * Math.abs(S(u * 0.06 + 0.4)), { edge: '#3a3a66' })
    ridge(b, '#1a2143', (u) => 33 - 3 * S(u * 0.1 + 2), { edge: '#553f69' })
    // The viaduct.
    b.d('#3a3a66', 34, 27, 46, 2)
    for (let u = 38; u < 80; u += 9) b.d('#303560', u, 29, 3, 14)
    ridge(b, '#11172f', (u) => 42 + 2 * S(u * 0.13))
    for (let n = 0; n < 12; n++) {
      b.d(n % 3 ? '#9f514b' : '#7a4238', 15 - n, 36 + n, 18 + n * 2, 1)
      for (let u = 16 - n + (n % 2) * 3; u < 32 + n; u += 6) if (n) b.d('#6d3945', u, 36 + n, 1, 1)
    }
    b.d('#ffcc87', 15, 36, 18, 1)
  },
  live(p, t) {
    const way = passing(t, 15, 7)
    if (way === null) return
    const x = R(86 - way * 150)
    for (let n = 0; n < 5; n++) {
      const u = x + n * 13
      if (u + 12 < 34) continue
      const from = Math.max(34, u)
      p.d(n ? '#6d3945' : '#472a3c', from, 20, u + 12 - from, 7)
      p.d('#ed965b', from, 20, u + 12 - from, 1)
      for (const d of [2, 6]) if (n && u + d >= 34) p.d('#ffe29c', u + d, 22, 3, 2)
      if (!n && u >= 34) p.d('#fff3bb', u, 23, 1, 2)
    }
    // Beside the bridge it goes behind the hill.
  },
}

export const high = { clockwork, canopy, harbour, sleeper }
