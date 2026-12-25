import { ink, peach } from '../../../art/brush.js'
import { drift } from '../../kit/paint/raster.js'
import { at } from './ground.js'

// What some pieces of the country have that is as high as the train, though nobody would expect it to be.

export const warm = (b, x, y, w = 3, h = 4) => {
  b.d('#7a4260', x - 1, y - 1, w + 2, h + 2)
  b.d(peach, x, y, w, h)
}

// She stands behind the hills and grazes; her wool is grass, and somebody lives up there.
export function great(b, c) {
  for (const [x, w] of [
    [262, 26],
    [306, 22],
    [448, 26],
    [494, 22],
  ])
    for (let y = at(19); y < at(33); y++) {
      b.d(ink, x - 1, y, w + 2, 1)
      b.d(c.near, x, y, w, 1)
      b.d(c.lit, x, y, 3, 1)
    }
  const curls = []
  for (let n = 0; n < 44; n++) {
    const [a, far] = [n * 2.39996, Math.sqrt(n / 44)]
    curls.push([382 + Math.cos(a) * far * 128, at(17.4) + Math.sin(a) * far * 62, 26 - 5 * far])
  }
  for (const [x, y, r] of curls) b.disk(ink, x, y, r + 1)
  for (const [x, y, r] of curls) b.disk(c.slope, x, y, r)
  curls.sort((one, two) => two[1] - one[1])
  for (const [x, y, r] of curls) {
    b.disk(c.wool, x - 2, y - 3, r - 5)
    b.disk(c.slope, x + 1, y + 2, r - 8)
    for (let u = -9; u < 10; u++) b.d(c.fleece, x - 4 + u, y - r + 3 + Math.round((u * u) / 14), 1, 2)
  }
  // Her head hangs down to the hedge.
  for (let v = 0; v < 92; v++) {
    const u = v / 92
    const round = Math.sqrt(Math.min(1, (v + 1) / 14, (92 - v) / 12))
    const w = Math.round((46 - 16 * u + 8 * Math.sin(u * 3.1)) * round)
    const x = Math.round(238 - 26 * Math.sin(u * 1.5))
    b.d(ink, x - (w >> 1) - 1, at(17.6) + v, w + 2, 1)
    b.d(c.near, x - (w >> 1), at(17.6) + v, w, 1)
    b.d(c.lit, x - (w >> 1), at(17.6) + v, 3, 1)
  }
  for (let v = 0; v < 30; v++) b.d(v % 29 ? c.near : ink, 250 + v * 0.7, at(18.2) + v, 13 - v * 0.3, 1)
  b.d(peach, 214, at(20.4), 7, 2)
  b.d(ink, 214, at(20.4) + 2, 7, 1)
  // The hut, its path of steps and its smoke.
  const [x, y] = [392, at(12.9)]
  b.d(ink, x - 1, y - 26, 44, 30)
  b.d('#5c344a', x, y - 25, 42, 28)
  for (let u = 6; u < 42; u += 7) b.d('#41234b', x + u, y - 25, 1, 28)
  for (let v = 0; v < 15; v++)
    b.d(v % 14 ? '#7c4650' : ink, x - 6 + v * 1.2, y - 26 - v, 54 - 2.4 * v, 1)
  b.d(ink, x + 31, y - 46, 6, 14)
  warm(b, x + 8, y - 18, 9, 9)
  warm(b, x + 26, y - 18, 8, 20)
}

// A thorn that has stood in the wind all its life: everything on it has fled to one side.
export function blown(b, c) {
  const foot = at(33)
  const spine = (v) => Math.round(170 + 150 * (v / 300) ** 1.7)
  for (let v = 0; v < 300; v++) {
    const w = Math.round(9 + 20 * (1 - v / 300) ** 1.5)
    b.d(ink, spine(v) - (w >> 1) - 1, foot - v, w + 2, 1)
    b.d('#3a2233', spine(v) - (w >> 1), foot - v, w, 1)
    b.d('#a85c50', spine(v) - (w >> 1), foot - v, 2, 1)
  }
  for (const [n, v] of [140, 186, 226, 262, 292].entries()) {
    const [x, y, long] = [spine(v), foot - v, 150 + 80 * drift(n * 3.7, 2, 29) - 12 * n]
    for (let u = 0; u < long; u++) {
      const rise = Math.round(-24 * Math.sin((u / long) * 1.9) + 3 * drift(u * 0.06, n, 24))
      b.d(ink, x + u, y + rise - 1, 1, Math.max(3, 9 - (u >> 4)))
    }
    for (let k = 0; k < 26; k++) {
      const u = long * (0.24 + 0.76 * drift(k * 3.3, n, 25))
      const rise = -24 * Math.sin((u / long) * 1.9) - 4 - 8 * drift(k * 2.1, n, 26)
      b.disk(c.near, x + u, y + rise, 19 - (u / long) * 9, 6)
      b.d(c.lit, x + u - 12, y + rise - 6, 20, 1)
      b.d(k % 2 ? '#ffcc87' : '#ed965b', x + u - 6 + (k % 5) * 3, y + rise - 4, 3, 2)
    }
  }
}

// Whoever put it up has lent it a coat and a hat. The birds on the next piece but one think well of it.
export function scarecrow(b) {
  const { d } = b
  const y = at(11)
  d(ink, 396, y, 11, at(33) - y)
  d('#5c344a', 397, y, 9, at(33) - y)
  d('#a85c50', 397, y, 2, at(33) - y)
  d(ink, 296, y + 37, 212, 9)
  d('#7c4650', 297, y + 38, 210, 6)
  // Sleeves with nothing in them but the wood and some straw.
  for (const way of [-1, 1])
    for (let u = 18; u < 92; u++) {
      const x = 401 + way * u
      const sag = Math.round(u * 0.1 + 4 * drift(u * 0.08, way + 2, 27))
      d(ink, x, y + 27 + (sag >> 1), 1, 34 + sag)
      d(u % 17 ? '#7a4260' : '#5a3158', x, y + 28 + (sag >> 1), 1, 31 + sag)
      d('#c57351', x, y + 28 + (sag >> 1), 1, 1)
      if (u > 86) for (let k = 0; k < 4; k++) d('#e8c99a', x, y + 33 + k * 8, 3, 2)
    }
  for (let v = 0; v < 176; v++) {
    const half = Math.round(27 + v * 0.17 + 5 * Math.sin(v * 0.05))
    const ragged = v > 156 && drift(v, 3, 28) > 0.5 ? 6 : 0
    d(ink, 401 - half - 1, y + 26 + v, 2 * half + 2 - ragged, 1)
    d('#5a3158', 401 - half, y + 26 + v, 2 * half - ragged, 1)
    d('#7a4260', 401 - half, y + 26 + v, Math.round(half * 0.8), 1)
    d('#c57351', 401 - half, y + 26 + v, 2, 1)
    d('#41234b', 401, y + 26 + v, 2, 1)
    if (v % 34 === 16) b.disk(peach, 409, y + 26 + v, 3)
  }
  d('#a45658', 380, y + 22, 44, 12)
  d('#a45658', 414, y + 30, 11, 40)
  b.disk(ink, 401, y + 2, 25)
  b.disk('#e8c99a', 401, y + 2, 24)
  b.disk('#d4a27c', 407, y + 6, 17)
  for (const x of [391, 405]) d(ink, x, y - 1, 4, 5)
  for (let u = 0; u < 20; u += 4) d('#7a4260', 390 + u, y + 13 + (u % 8 ? 2 : 0), 3, 1)
  d(ink, 360, y - 14, 84, 8)
  d('#41234b', 362, y - 13, 80, 5)
  d(ink, 376, y - 50, 50, 38)
  d('#41234b', 377, y - 49, 48, 36)
  d('#5a3158', 377, y - 49, 14, 36)
  d('#a45658', 377, y - 21, 48, 7)
}

// Reeds as high as the train, for whoever is so small.
export function reeds(b, c) {
  for (const [n, [x, high, lean]] of [
    [62, 356, 10],
    [96, 300, -8],
    [128, 410, 16],
    [170, 262, 12],
    [300, 330, -14],
    [334, 386, 8],
  ].entries()) {
    const foot = at(33)
    const bent = (v) => Math.round(x + lean * (v / high) ** 2)
    for (let v = 0; v < high; v++) {
      b.d(ink, bent(v) - 2, foot - v, 6, 1)
      b.d(c.middle, bent(v) - 1, foot - v, 4, 1)
      b.d(c.rim, bent(v) - 1, foot - v, 1, 1)
    }
    // The brown head, and a thin tip over it.
    for (let v = high - 74; v < high - 16; v++) {
      const w = 7 - Math.round(3 * Math.max(0, 1 - Math.min(v - high + 74, high - 16 - v) / 5))
      b.d(ink, bent(v) - w, foot - v, 2 * w + 2, 1)
      b.d('#5c344a', bent(v) - w + 1, foot - v, 2 * w, 1)
      b.d('#a85c50', bent(v) - w + 1, foot - v, 3, 1)
    }
    // Long leaves that break and hang.
    for (const [from, way] of [
      [high * 0.3, 1],
      [high * 0.45, -1],
      [high * 0.55, n % 2 ? 1 : -1],
    ])
      for (let u = 0; u < 62; u++) {
        const y = Math.round(foot - from - 62 * Math.sin((u / 62) * 2.5) + (u > 40 ? (u - 40) * 0.8 : 0))
        const w = Math.max(1, Math.round(7 * (1 - u / 62)))
        b.d(c.near, bent(from) + way * u, y, 1, w)
        b.d(c.rim, bent(from) + way * u, y, 1, 1)
      }
  }
}
