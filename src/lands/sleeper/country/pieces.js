import { ink, peach, cream } from '../../../art/brush.js'
import { drift } from '../../kit/paint/raster.js'
import { at, base, seam, tones, tall, wide } from './ground.js'
import { sheet } from './sheet.js'

// The twelve pieces, each with one thing that is as high as the train and one that is small.

const warm = (b, x, y, w = 3, h = 4) => {
  b.d('#7a4260', x - 1, y - 1, w + 2, h + 2)
  b.d(peach, x, y, w, h)
}

function trunk(b, x, y, high, thick, dark, light, lean = 0) {
  for (let v = 0; v < high; v++) {
    const u = v / high
    const w = Math.round(thick * (1 - u * 0.5) + 5 * Math.max(0, 1 - v / 12))
    const at = Math.round(x + lean * u * u)
    b.d(dark, at - (w >> 1), y - v, w, 1)
    b.d(light, at - (w >> 1), y - v, Math.max(1, w >> 2), 1)
  }
}

function crown(b, x, y, r, dark, light, seed) {
  for (let n = 0; n < 11; n++) {
    const a = n * 2.4
    const far = r * 0.75 * Math.sqrt(n / 11)
    b.disk(dark, x + far * Math.cos(a) * 1.35, y + far * Math.sin(a) * 0.8, r * 0.5)
  }
  for (let n = 0; n < 60; n++) {
    const [u, v] = [drift(n * 3.1, seed, 31) - 0.5, drift(n * 5.7, seed, 32) - 0.5]
    b.d(light, x + u * r * 2.6, y - r * 0.2 + v * r * 1.5, 4, 1)
  }
}

// Foliage in tufts: a dark body with lit edges on the left and above.
function leaves(b, x, y, w, h, dark, light, seed) {
  for (let n = 0; n < 60; n++) {
    const [a, u] = [6.28 * drift(n * 7.3, seed, 71), Math.sqrt(drift(n * 3.9, seed, 72))]
    b.disk(dark, x + Math.cos(a) * u * w, y + Math.sin(a) * u * h, 17, 12)
  }
  for (let n = 0; n < 70; n++) {
    const [a, u] = [6.28 * drift(n * 5.3, seed, 73), Math.sqrt(drift(n * 2.9, seed, 74))]
    const [p, q] = [x + Math.cos(a) * u * w, y + Math.sin(a) * u * h]
    b.disk(light, p, q, 7, 4)
    b.d(n % 4 ? '#3f7f7a' : '#8fb48c', p - 5, q - 4, 7, 1)
  }
}

const paint = {
  // Little Wanting: the deck stands on trestles, behind it two poplars and a path.
  h(b, c) {
    base(b, 'h', c)
    for (const x of [60, 92, 566]) {
      for (let v = 0; v < 190; v++) {
        const w = Math.round(
          11 * Math.sin((Math.PI * Math.min(v, 178)) / 190) ** 0.6 + drift(v * 0.3, x, 5) * 4,
        )
        b.d(c.middle, x - (w >> 1), at(33) - v, w, 1)
        if (v % 3) b.d(c.lit, x - (w >> 1), at(33) - v, 2, 1)
      }
    }
    for (let x = 136; x < 512; x += 74) {
      for (const u of [0, 34]) {
        b.d(ink, x + u - 1, at(17.4), 8, at(33.4) - at(17.4))
        b.d('#5c344a', x + u, at(17.4), 6, at(33.4) - at(17.4))
        b.d('#a85c50', x + u, at(17.4), 2, at(33.4) - at(17.4))
      }
      for (let r = 18.2; r < 32; r += 4.6) {
        b.line('#5c344a', x + 3, at(r), x + 36, at(r + 4), 2)
        b.line('#3a2233', x + 36, at(r), x + 3, at(r + 4), 2)
        b.d('#7c4650', x - 3, at(r) - 2, 46, 3)
      }
    }
  },
  // Eleven sheep, and a shepherd's hut on a high back.
  s(b, c) {
    base(b, 's', c)
    trunk(b, 470, at(33), 170, 15, c.near, c.lit, -26)
    crown(b, 440, at(21), 44, c.near, c.lit, 4)
    for (let n = 0; n < 11; n++) {
      const x = 46 + n * 38 + Math.round(16 * drift(n * 1.7, 2, 40))
      const y = at(32.4) - Math.round(10 * drift(n * 2.3, 3, 41))
      b.disk(ink, x, y - 6, 9, 6)
      b.disk('#d8c9c4', x, y - 7, 8, 5)
      b.disk(cream, x - 2, y - 9, 5, 2)
      for (const u of [-5, 4]) b.d(ink, x + u, y - 2, 2, 5)
      const way = n % 3 ? -1 : 1
      b.disk(ink, x + way * 9, y - 8 + (n % 4 === 1 ? 4 : 0), 3)
    }
    b.d(ink, 548, at(29.6), 40, 26)
    b.d(c.middle, 549, at(29.6) + 1, 38, 24)
    for (let v = 0; v < 12; v++) b.d(ink, 544 + v, at(29.6) - v, 48 - 2 * v, 1)
    warm(b, 562, at(30.2), 6, 6)
  },
  // One tree as high as a house of five floors. Its limbs are in `solids.js`.
  w(b, c) {
    base(b, 'w', c)
    for (const [x, high] of [
      [30, 150],
      [76, 190],
      [560, 180],
      [612, 130],
    ])
      b.pine(x, at(33), high, c.middle, c.lit)
    // The great trunk, with its roots.
    for (let v = 0; v < at(33.6) - at(8); v++) {
      const u = v / (at(33.6) - at(8))
      const w = Math.round(38 - 12 * u + 34 * Math.max(0, 1 - v / 60) ** 2 + 6 * drift(v * 0.05, 1, 44))
      const x = 306 + Math.round(10 * Math.sin(v * 0.012))
      const y = at(33.6) - v
      b.d(ink, x - (w >> 1) - 1, y, w + 2, 1)
      b.d('#3a2233', x - (w >> 1), y, w, 1)
      for (let k = 0; k < w; k += 5)
        if (drift(k * 0.8 + v * 0.01, v * 0.03, 45) > 0.45)
          b.d(k < w / 3 ? '#a85c50' : '#5c344a', x - (w >> 1) + k, y, 2, 1)
    }
    // The crown, wider than a carriage is long.
    for (const [n, [x, r, w, h]] of [
      [110, 10.5, 78, 46],
      [210, 7.6, 92, 60],
      [330, 6.4, 112, 58],
      [446, 8, 90, 58],
      [532, 11, 70, 40],
      [300, 11.4, 200, 34],
    ].entries()) {
      leaves(b, x, at(r), w, h, '#16243c', '#1f3a4c', n)
    }
    b.disk(ink, 300, at(26), 13, 17)
    b.disk('#ed965b', 300, at(26), 10, 14)
    b.disk('#ffcc87', 299, at(26) + 3, 6, 8)
    b.d(ink, 299, at(25), 2, 30)
    b.d(ink, 290, at(26), 20, 2)
  },
  // Telegraph poles, their wires and nine birds.
  p(b, c) {
    base(b, 'p', c)
    for (let n = 0; n < 4; n++) {
      const x = 72 + n * 166
      b.d(ink, x - 4, at(9), 9, at(33) - at(9))
      b.d('#5c344a', x - 3, at(9), 7, at(33) - at(9))
      b.d('#a85c50', x - 3, at(9), 2, at(33) - at(9))
      for (const r of [9.6, 11.2]) {
        b.d(ink, x - 27, at(r) - 1, 55, 6)
        b.d('#7c4650', x - 26, at(r), 53, 4)
        for (const u of [-24, -12, 11, 23]) b.d('#a9d3d8', x + u, at(r) - 6, 4, 6)
      }
    }
    for (const r of [9.3, 10.9])
      for (let x = 0; x < wide; x++) {
        const u = ((x - 72 + 166 * 4) % 166) / 166
        b.d('#8993ae', x, Math.round(at(r) + 22 * 4 * u * (1 - u) * 0.8), 1, 1)
      }
    for (let n = 0; n < 9; n++) {
      const x = 258 + n * 13
      const u = ((x - 72) % 166) / 166
      const y = Math.round(at(9.3) + 17.6 * 4 * u * (1 - u))
      b.disk(ink, x, y - 5, 4, 5)
      b.disk(ink, x + 2, y - 10, 3)
      b.d(peach, x + 5, y - 10, 2, 1)
    }
  },
  // The tank on its iron legs; what pours out of it is in `solids.js`.
  a(b, c) {
    base(b, 'a', c)
    const [l, r] = [214, 366]
    for (const x of [l + 10, l + 66, r - 18]) {
      b.d(ink, x - 1, at(14), 10, at(33) - at(14))
      b.d('#4d5a86', x, at(14), 8, at(33) - at(14))
      b.d('#8993ae', x, at(14), 2, at(33) - at(14))
    }
    for (let row = 15; row < 32; row += 5.6) {
      b.line('#303a63', l + 14, at(row), l + 68, at(row + 5), 2)
      b.line('#303a63', r - 16, at(row), l + 72, at(row + 5), 2)
      b.d('#303a63', l + 8, at(row), r - l - 18, 3)
    }
    b.d(ink, l - 2, at(6.4), r - l + 4, at(14.2) - at(6.4))
    for (let x = l; x < r; x++) {
      const u = (x - l) / (r - l)
      b.d(
        u < 0.14 ? '#d4825f' : u < 0.4 ? '#a85c50' : u < 0.75 ? '#7c4650' : '#5c344a',
        x,
        at(6.6),
        1,
        at(14) - at(6.6),
      )
      if (x % 13 === 0) b.d('#3a2233', x, at(6.6), 1, at(14) - at(6.6))
    }
    for (const row of [7.6, 10, 12.6]) {
      b.d(ink, l - 1, at(row), r - l + 2, 5)
      b.d('#8993ae', l, at(row) + 1, r - l, 1)
    }
    for (let v = 0; v < 34; v++)
      b.d(v ? '#41234b' : peach, l - 10 + v * 2.4, at(6.4) - v, r - l + 20 - v * 4.8, 1)
    b.d('#d8e8ea', l + 40, at(10.7), 70, 20)
    b.d('#2f7f97', l + 42, at(10.7) + 2, 66, 16)
    for (let u = 0; u < 60; u += 12) b.d('#a9d3d8', l + 46 + u, at(10.7) + 8 + (u % 24 ? 3 : 0), 9, 2)
  },
  // Inside the hill it is dark. The hill itself is in `solids.js`.
  t(b, c) {
    base(b, 't', c)
    const { d } = b
    for (let x = 0; x < wide; x++) {
      const mouth = Math.min(x, wide - 1 - x)
      const top = at(12.5)
      d(mouth < 4 ? '#5c344a' : '#0a0d1e', x, top, 1, at(38) - top)
      for (let y = top; y < at(36); y += 2)
        if (drift(x * 0.045, y * 0.09, 51) > 0.64) d('#151a35', x, y, 1, 2)
    }
    // Ribs of brick, and in every bay a small lamp that is out.
    for (let x = 24; x < wide; x += 74) {
      d('#1d2142', x, at(13), 9, at(35.4) - at(13))
      d('#2a2c55', x, at(13), 2, at(35.4) - at(13))
      for (let y = at(13); y < at(35); y += 9) d('#0a0d1e', x, y, 9, 1)
      d('#2a2c55', x + 38, at(27), 6, 8)
    }
  },
  // Still water with a rowing boat and a willow.
  o(b, c) {
    base(b, 'o', c)
    lake(b, c)
    trunk(b, 520, at(33), 190, 20, c.near, c.lit, -30)
    for (let n = 0; n < 42; n++) {
      const x = 416 + n * 5
      const top = at(21) - Math.round(34 * Math.sin((Math.PI * n) / 42))
      const long = 60 + Math.round(90 * drift(n * 0.7, 1, 52))
      b.d(n % 3 ? c.near : c.middle, x, top, 4, long)
      b.d(c.lit, x, top + (n % 5) * 7, 1, long * 0.4)
    }
    b.d(ink, 190, at(32) - 7, 66, 9)
    b.d('#a85c50', 192, at(32) - 6, 62, 3)
    b.d('#5c344a', 196, at(32) - 3, 54, 4)
    b.line('#d4825f', 214, at(32) - 12, 244, at(32) + 4, 2)
    b.d(ink, 186, at(32) - 9, 8, 4)
  },
  // The moon hangs from a crane over its own lake.
  m(b, c) {
    base(b, 'm', c)
    lake(b, c)
    const x = 170
    for (const u of [0, 26]) {
      b.d(ink, x + u - 1, at(4), 9, at(33) - at(4))
      b.d('#3a2233', x + u, at(4), 7, at(33) - at(4))
      b.d('#7c4650', x + u, at(4), 2, at(33) - at(4))
    }
    for (let row = 5; row < 32; row += 3) {
      b.line('#5c344a', x + 3, at(row), x + 30, at(row + 3), 2)
      b.d('#7c4650', x, at(row), 33, 2)
    }
    b.d(ink, x - 30, at(3.4), 270, 9)
    b.d('#7c4650', x - 29, at(3.4) + 1, 268, 6)
    b.d('#d4825f', x - 29, at(3.4) + 1, 268, 1)
    b.line('#5c344a', x + 30, at(8), x + 110, at(3.8), 3)
    b.d(ink, x - 36, at(3.4) + 6, 34, 26)
    b.d('#41234b', x - 35, at(3.4) + 7, 32, 24)
    const [mx, my] = [378, at(10.4)]
    for (const u of [-1, 0]) b.d(u ? ink : '#e8c99a', mx + u, at(3.8), 2, my - 60 - at(3.8))
    b.ctx.globalAlpha = 0.1
    for (const r of [104, 84]) b.disk('#d8e8ea', mx, my, r)
    b.ctx.globalAlpha = 1
    b.disk(ink, mx, my, 63)
    b.disk('#f0f6ee', mx, my, 61)
    b.disk('#fff3bb', mx - 3, my - 3, 56)
    for (const [u, v, r] of [
      [-22, -14, 12],
      [16, 8, 17],
      [-8, 28, 8],
      [28, -24, 7],
      [-34, 14, 6],
    ]) {
      b.disk('#d8cfa0', mx + u, my + v, r)
      b.disk('#e8dcae', mx + u + 1, my + v + 2, r - 2)
    }
    // An iron ring in its upper edge.
    b.disk(ink, mx, my - 63, 7)
    b.disk('#ed965b', mx, my - 63, 5)
    b.disk(ink, mx, my - 63, 2)
    for (let n = 0; n < 15; n++) {
      const w = Math.round(74 - Math.abs(n - 6) * 6 + 20 * drift(n * 1.3, 4, 54))
      b.d(n % 3 ? '#a9b4c4' : cream, mx - (w >> 1) + (n % 2 ? 5 : -4), at(31.3) + n * 2, w, 1)
    }
  },
  // Stones somebody has set up, twice as high as the train.
  r(b, c) {
    base(b, 'r', c)
    for (const [x, w, high, lean] of [
      [70, 40, 200, 8],
      [150, 34, 262, -10],
      [262, 48, 320, 6],
      [372, 40, 290, -4],
      [452, 30, 236, 12],
      [560, 44, 180, -8],
    ])
      for (let v = 0; v < high; v++) {
        const u = v / high
        const half = Math.round(
          (w / 2) * (1 - 0.28 * u) * Math.min(1, Math.sqrt((high - v) / 9)) + 2 * drift(v * 0.07, x, 55),
        )
        const m = Math.round(x + lean * u)
        const y = at(33) - v
        b.d(ink, m - half - 1, y, 2 * half + 2, 1)
        b.d(c.middle, m - half, y, 2 * half, 1)
        b.d(c.rim, m - half, y, 2 + (drift(v * 0.2, x, 56) > 0.6 ? 2 : 0), 1)
        if (drift(v * 0.11, x, 57) > 0.7) b.d(c.near, m - half + 8, y, half, 1)
      }
    // One of them lies across two others.
    b.d(ink, 246, at(33) - 334, 146, 26)
    b.d(c.middle, 247, at(33) - 333, 144, 23)
    b.d(c.rim, 247, at(33) - 333, 144, 2)
  },
  // The crossing: gates, lamps, the keeper's box on its legs, a cow.
  c(b, c) {
    base(b, 'c', c)
    for (const x of [178, 430]) {
      b.d(ink, x - 5, at(12), 11, at(33) - at(12))
      b.d('#e8c99a', x - 4, at(12), 9, at(33) - at(12))
      for (let y = at(12); y < at(33); y += 28) b.d('#a45658', x - 4, y, 9, 14)
      const way = x < 300 ? 1 : -1
      for (let n = 0; n < 116; n++) {
        const stripe = Math.floor(n / 16) % 2
        b.d(ink, x + way * n * 0.52, at(25) - n * 0.9 - 4, 6, 9)
        b.d(stripe ? '#a45658' : cream, x + way * n * 0.52, at(25) - n * 0.9 - 3, 5, 6)
      }
      b.disk(ink, x, at(13), 15)
      b.disk('#7a4260', x, at(13), 13)
      b.disk('#ff7a5c', x, at(13), 9)
      b.disk('#ffd0a0', x - 2, at(13) - 2, 4)
    }
    for (const x of [508, 566]) b.d('#3a2233', x, at(20), 6, at(33) - at(20))
    for (let row = 21; row < 32; row += 4) b.line('#5c344a', 510, at(row), 568, at(row + 4), 2)
    b.d(ink, 496, at(16), 90, 68)
    b.d('#7a4260', 498, at(16) + 2, 86, 64)
    for (let y = at(16) + 9; y < at(20); y += 9) b.d('#5a3158', 498, y, 86, 1)
    for (let v = 0; v < 24; v++)
      b.d(v ? '#303a63' : '#8993ae', 488 + v * 1.4, at(16) - v, 106 - v * 2.8, 1)
    for (const x of [508, 536, 562]) warm(b, x, at(17), 14, 20)
    // The cow leans over the gate.
    b.d(ink, 286, at(31) - 4, 54, 20)
    b.d(cream, 287, at(31) - 3, 52, 17)
    for (const [u, v, w, h] of [
      [8, 1, 14, 9],
      [30, 5, 12, 8],
    ])
      b.d('#5c344a', 287 + u, at(31) - 3 + v, w, h)
    for (const u of [3, 10, 40, 47]) b.d(ink, 287 + u, at(32), 4, 16)
    b.d(ink, 270, at(30.4) - 6, 20, 15)
    b.d(cream, 271, at(30.4) - 5, 18, 12)
    b.d('#d4825f', 270, at(30.4) + 2, 7, 6)
    b.d(ink, 278, at(30.4) - 2, 2, 2)
    b.d(ink, 240, at(32) - 4, 92, 4)
  },
  // Gorse in flower, and one thorn tree the wind has made.
  g(b, c) {
    base(b, 'g', c)
    trunk(b, 210, at(33), 150, 14, c.near, c.lit, 40)
    for (let n = 0; n < 7; n++) {
      b.disk(c.near, 262 + n * 24, at(24) - n * 5 + (n % 2) * 6, 26 - n * 2, 12)
      b.d(c.lit, 248 + n * 24, at(24) - n * 5 - 11 + (n % 2) * 6, 26, 1)
    }
    for (let n = 0; n < 46; n++) {
      const x = Math.round(wide * drift(n * 3.7, 1, 60) * 1.3 - 90)
      const y = at(33) - Math.round(14 * drift(n * 2.1, 2, 61))
      if (x < 14 || x > wide - 14) continue
      b.disk(c.near, x, y, 13, 9)
      for (let k = 0; k < 7; k++)
        b.d(k % 2 ? '#ffcc87' : '#ed965b', x - 10 + ((k * 37) % 20), y - 8 + ((k * 13) % 9), 2, 2)
    }
  },
  // A paling that goes over hill and dale, and a scarecrow that has been given a coat.
  f(b, c) {
    base(b, 'f', c)
    for (let x = 6; x < wide - 4; x += 22) {
      const y = at(32.8)
      const high = 40 + Math.round(10 * drift(x * 0.05, 1, 62))
      b.d(ink, x - 1, y - high, 8, high)
      b.d('#7c4650', x, y - high + 1, 6, high)
      b.d('#d4825f', x, y - high + 1, 2, high)
      for (const v of [12, 27]) b.d('#5c344a', x + 6, y - v - 6, 16, 4)
    }
    b.d('#3a2233', 398, at(16), 7, at(33) - at(16))
    b.d('#5c344a', 340, at(20), 124, 6)
    for (let v = 0; v < 96; v++)
      b.d(v % 13 ? '#41234b' : '#5a3158', 376 - v * 0.14, at(19.4) + v, 50 + v * 0.28, 1)
    b.d('#7a4260', 338, at(19.6), 44, 20)
    b.d('#7a4260', 420, at(19.6), 44, 20)
    b.disk('#e8c99a', 401, at(17.6), 15)
    b.d(ink, 394, at(17.4), 3, 3)
    b.d(ink, 405, at(17.4), 3, 3)
    b.d(ink, 378, at(16.6), 48, 5)
    b.d(ink, 388, at(15), 28, 26)
    b.d('#a45658', 388, at(16.3), 28, 3)
  },
}

function lake({ d }, c) {
  for (let x = 0; x < wide; x++) {
    const edge = Math.min(x, wide - 1 - x)
    if (edge < 40) continue
    const y = at(31) + Math.round(5 * drift(x * 0.03, 2, 65)) + Math.max(0, 14 - ((edge - 40) >> 1))
    d(c.far, x, y, 1, at(33.2) - y)
    if (drift(x * 0.05, 3, 66) > 0.55) d(c.rim, x, y + 7, 1, 1)
    if (drift(x * 0.04, 8, 67) > 0.6) d(c.rim, x, y + 17, 1, 1)
  }
}
const evenings = {
  h: '#c57351',
  s: '#7a5a8c',
  w: '#3f7f7a',
  p: '#d47a4a',
  a: '#4a7a9c',
  t: '#3a4066',
  o: '#5a8f7a',
  m: '#8fa8c8',
  r: '#8c4a7a',
  c: '#b8505a',
  g: '#c9a04a',
  f: '#9a6aa0',
}

/** The drawings by letter. The gap has none. */
export const pieces = Object.fromEntries(
  Object.entries(paint).map(([letter, draw], n) => {
    const c = tones(evenings[letter], 20 + n)
    return [
      letter,
      sheet(wide, tall, (b) => {
        draw(b, c)
        seam(b)
      }),
    ]
  }),
)
