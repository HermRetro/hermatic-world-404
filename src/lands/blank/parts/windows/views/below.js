// The Burrows, the Waterworks, the Undercroft and the Mines, each from the place where its light was seen.
// A view is seen through a window behind the page, so left and right are the other way round.
import { dots, hoop, passing, ridge, wide } from './strokes.js'

const S = Math.sin
const R = Math.round

// A plank bridge under the roots, and across the cave a tree in which somebody has rooms.
const burrows = {
  seat: [30, 33],
  side: 1,
  sound: 'rope',
  still(b) {
    b.d('#2a1830', 0, 0, wide, 48)
    ridge(b, '#3a2038', (u) => 14 + 5 * S(u * 0.09), { to: 40 })
    ridge(b, '#5a2f4c', (u) => 37 + 3 * S(u * 0.11 + 2))
    for (const [u, long] of [
      [6, 15],
      [17, 9],
      [25, 13],
      [41, 18],
      [49, 10],
    ])
      for (let n = 0; n < long; n++) b.d('#41234b', u - ((long - n) >> 2), n, 1 + ((long - n) >> 1), 1)
    ridge(b, '#7a3f49', (u) => 5 - 2 * S(u * 0.1), { to: 0 })
    b.d('#41234b', 0, 0, wide, 3)
    for (let u = 0; u < 64; u++) b.d('#c57351', u, 3 + R(1.4 * S(u * 0.12)), 1, 1)
    // The tree, its bark in long strokes and two windows in it.
    b.d('#6d3945', 63, 0, 17, 48)
    for (let u = 64; u < 80; u += 3) for (let v = (u * 7) % 9; v < 48; v += 9) b.d('#9f514b', u, v, 1, 6)
    b.d('#41234b', 62, 0, 1, 48)
    b.d('#ed965b', 63, 0, 1, 48)
    b.d('#2a1830', 68, 8, 8, 10)
    b.d('#ffcc87', 69, 9, 6, 8)
    b.d('#9f514b', 71, 9, 1, 8)
    b.d('#9f514b', 69, 12, 6, 1)
    // The bridge on its thin rods.
    for (const u of [9, 21, 38, 52]) b.d('#8a4d4c', u, 34, 1, 14)
    b.d('#9f514b', 0, 33, 63, 2)
    b.d('#ffcc87', 0, 33, 63, 1)
    for (let u = 5; u < 63; u += 7) b.d('#5a2f4c', u, 33, 1, 2)
    b.d('#2a1830', 67, 30, 9, 11)
    b.d('#ed965b', 68, 31, 7, 9)
  },
  live(p, t) {
    // Pails come by on a rope, with nobody pulling.
    p.d('#8a4d4c', 0, 19, 63, 1)
    for (let n = 0; n < 4; n++) {
      const u = R((t * 5 + n * 19) % 76) - 8
      if (u > 56) continue
      p.d('#ed965b', u + 2, 20, 1, 2)
      p.d('#c57351', u, 22, 5, 4)
      p.d('#ffcc87', u, 22, 5, 1)
    }
    // In the lower room somebody crosses the floor.
    const way = passing(t, 11, 4)
    if (way !== null) p.d('#41234b', 67 + R(way * 9), 34, 3, 6)
    p.d('#fff3bb', 71, 31, 1, 2)
  },
}

// The Nave: pillars that stand in water, three lamps on chains, light from below.
const waterworks = {
  seat: [13, 34],
  side: 1,
  sound: 'drip',
  still(b) {
    b.d('#16414a', 0, 0, wide, 48)
    for (const u of [28, 47, 66]) {
      b.disk('#1f5c5f', u + 5, 16, 8, 10)
      b.d('#1f5c5f', u - 3, 16, 17, 24)
    }
    for (const u of [20, 39, 58, 76]) {
      b.d('#0f2a33', u - 1, 0, 8, 42)
      b.d('#2b5560', u, 0, 5, 42)
      b.d('#5b7590', u, 0, 1, 42)
      b.d('#5b7590', u - 2, 7, 9, 1)
      b.d('#0f2a33', u - 1, 8, 7, 1)
    }
    ridge(b, '#0f2a33', (u) => 4 + 2 * ((u >> 3) % 2), { to: 0 })
    b.d('#0f2a33', 0, 0, wide, 4)
    for (const u of [33, 52, 71]) {
      b.d('#a85c50', u, 4, 1, 9)
      b.d('#a85c50', u - 5, 13, 11, 2)
      b.d('#ffcc87', u - 5, 13, 11, 1)
      for (const d of [-4, 0, 4]) b.d('#fff3bb', u + d, 11, 1, 2)
    }
    // Her ledge.
    b.d('#3f5f70', 0, 34, 20, 14)
    b.d('#cfeadb', 0, 34, 20, 1)
    for (const [u, v] of [
      [6, 35],
      [14, 35],
      [2, 40],
      [10, 40],
    ])
      b.d('#16414a', u, v, 1, 5)
    b.d('#16414a', 0, 39, 20, 1)
  },
  live(p, t) {
    p.d('#2f7f97', 20, 41, 60, 7)
    for (let n = 0; n < 7; n++) {
      const u = 20 + ((((n * 23 + R(t * 2.5)) % 62) + 62) % 62)
      p.d(n % 2 ? '#5fb7c6' : '#a5f3ee', u, 41 + ((n * 5) % 7), 5 + (n % 3) * 2, 1)
    }
    // A broad back comes up between the pillars, looks at nothing, and goes down again.
    const way = passing(t, 17, 8)
    if (way !== null) {
      const up = R(5 * S(way * Math.PI))
      for (let v = 0; v < up; v++)
        p.d('#0e2c4a', 45 - v * 2 - (v ? 2 : 0), 41 - up + v + 1, 15 + v * 4, 1)
      if (up > 3) p.d('#fff3bb', 58, 41 - up + 2, 1, 1)
    }
  },
}

// Fallen houses, stuck in each other, and a lantern that still stands upright in the street.
const undercroft = {
  seat: [50, 38],
  side: -1,
  sound: 'settle',
  still(b) {
    b.d('#2a2544', 0, 0, wide, 48)
    // Walls that lie any way they like.
    for (const [x, y, w, h, lean] of [
      [4, 8, 18, 14, 4],
      [30, 3, 17, 13, -4],
      [60, 10, 16, 15, 3],
      [44, 19, 14, 10, -2],
    ])
      for (let n = 0; n < h; n++) {
        const u = x + R((lean * n) / h)
        b.d(lean > 0 ? '#3f3a5e' : '#34304f', u, y + n, w, 1)
        b.d('#5d5680', u, y + n, 1, 1)
        if (n % 4 === 3)
          for (let k = (n >> 2) % 2 ? 2 : 5; k < w - 1; k += 6) b.d('#2a2544', u + k, y + n, 3, 1)
        if (!n) b.d('#857a9f', u, y, w, 1)
      }
    // A roof that points down, with its round window still lit.
    for (let n = 0; n < 11; n++) b.d(n % 3 ? '#6d3945' : '#8a4a5b', 24 + n, 20 + n, 22 - 2 * n, 1)
    b.d('#cfc5d2', 23, 19, 24, 1)
    b.disk('#ffcc87', 35, 24, 2)
    // The street.
    ridge(b, '#514a68', (u) => 38 + 1.3 * S(u * 0.2), { edge: '#cfc5d2' })
    for (let n = 0; n < 26; n++) b.d('#34304f', (n * 13) % 80, 41 + ((n * 7) % 7), 3, 1)
    b.d('#9f514b', 18, 22, 1, 16)
    b.d('#9f514b', 16, 21, 5, 1)
    b.d('#ffe29c', 17, 17, 3, 4)
    b.d('#9f514b', 16, 16, 5, 1)
  },
  live(p, t) {
    hoop(p, '#4b4264', 18, 19, 7)
    // Two windows, and whoever is behind them goes from one to the other.
    const at = (t % 14) / 14
    p.d(at < 0.55 ? '#ffcc87' : '#41234b', 9, 12, 4, 5)
    p.d(at > 0.45 ? '#ffcc87' : '#41234b', 66, 15, 4, 5)
    if (at > 0.3 && at < 0.4) p.d('#41234b', 10, 13, 2, 4)
    if (at > 0.6 && at < 0.72) p.d('#41234b', 67, 16, 2, 4)
  },
}

const tower = [
  [36, 12, 12, 36],
  [28, 24, 8, 24],
  [48, 20, 7, 28],
  [22, 34, 6, 14],
]
// The heart of the mines, which beats, and the old trestles before the dark.
const mines = {
  seat: [66, 36],
  side: -1,
  sound: 'crystal',
  still(b) {
    b.d('#11172f', 0, 0, wide, 48)
    ridge(b, '#1a2140', (u) => 6 + 4 * S(u * 0.13) + 2 * S(u * 0.41), { to: 0 })
    ridge(b, '#0c1226', (u) => 4 + 3 * S(u * 0.13) + 2 * S(u * 0.5), { to: 0 })
    b.d('#241a33', 0, 14, 80, 2)
    for (let u = 3; u < 80; u += 11) {
      b.d('#241a33', u, 14, 2, 34)
      b.line('#241a33', u, 18, u + 11, 28)
      b.line('#241a33', u + 11, 18, u, 28)
    }
    for (const [u, v, w, h] of tower) {
      b.d('#41306e', u, v, w, h)
      for (let n = 0; n < 6; n++) b.d('#41306e', u + n, v - n, Math.max(1, w - n * 2), 1)
      b.d('#694aa0', u, v, 1, h)
      b.d('#2a1f48', u + w - 2, v, 2, h)
    }
    // The balcony.
    b.d('#9f514b', 58, 36, 22, 2)
    b.d('#ffcc87', 58, 36, 22, 1)
    for (const u of [61, 75]) b.d('#472a3c', u, 38, 2, 10)
    b.line('#472a3c', 62, 46, 70, 38)
  },
  live(p, t) {
    // Light goes from the foot to the tip, slowly, and out.
    const beat = (t % 5) / 5
    for (const [n, [u, v, w, h]] of tower.entries()) {
      const at = beat * 1.5 - n * 0.1
      if (at < 0 || at > 1.15) continue
      const from = Math.max(v, 48 - R(at * h) - 5)
      p.d('#8f62b8', u, from, w - 2, Math.min(48, from + 9) - from)
      p.d('#d9b8f2', u, from, 1, Math.min(48, from + 9) - from)
    }
    dots(p, '#d9b8f2', [
      [39, 18],
      [43, 27],
      [31, 31],
      [51, 30],
    ])
  },
}

export const below = { burrows, waterworks, undercroft, mines }
