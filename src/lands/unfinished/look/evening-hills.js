import { speck } from '../../kit/paint/raster.js'
import { ridges } from './far.js'

// The hills behind the Last Line as they were meant: the same lines, finished. `x` runs in the pixels of the layer
// they stand in, so every stroke lies where the drawing has it.
const R = Math.round
const S = Math.sin
const { back, front } = ridges
const line = '#4a2f52'
const sky = ['#352f51', '#4b3a60', '#6b4569', '#91526c', '#b9646a', '#d98067', '#efa56c', '#ffcc87']
const far = (x) => R(back(x)) - 44
const near = (x) => R(front(x))

export const up = 330
export const down = 210

function heavens({ d, disk }, x0, wide, sun) {
  d(sky[0], x0, -up, wide, up + down)
  for (const [n, tone] of sky.slice(1).entries())
    for (let x = x0; x < x0 + wide; x += 2) {
      const y = R(-236 + n * 25 + 5 * S(x * 0.011 + n) + 3 * S(x * 0.027 + n * 2))
      d(tone, x, y, 2, down - y)
      for (let j = 0; j < 4; j++)
        if ((x / 2 + j) % (j < 2 ? 2 : 4) === 0) d(tone, x, y - 2 - j * 3, 2, 1)
    }
  const y = far(sun) - 6
  for (const [r, tone] of [
    [44, '#f7b877'],
    [31, '#ffdf9c'],
    [22, '#fff3bb'],
  ])
    disk(tone, sun, y, r)
  // Long clouds, lit from below.
  for (let n = 0; n < 13; n++) {
    const long = 50 + R(speck(n, 2, 91) * 120)
    const x = x0 + R(speck(n, 1, 91) * wide)
    const v = -212 + n * 11
    for (let k = 0; k < 5; k++) {
      const u = R(long * (1 - k * 0.17))
      d(k ? (n > 7 ? '#a45658' : '#7a4a68') : '#ffcc87', x - u / 2 + k * 5, v - k, u, 1)
    }
  }
}

function house(b, x, w, tall = 0.8, lit = true) {
  const y = near(x + w / 2) + 3
  const h = R(w * tall)
  b.d(line, x - 1, y - h - 1, w + 2, h + 2)
  b.d('#d9a07a', x, y - h, w, h)
  b.d('#a45658', x + R(w * 0.7), y - h, w - R(w * 0.7), h)
  for (let v = 0; v <= w / 2 + 2; v++) {
    b.d(line, x - 3 + v, y - h - v, w + 6 - 2 * v, 1)
    b.d(v % 3 ? '#8a3f4c' : '#a45658', x - 2 + v, y - h - v, w + 4 - 2 * v, 1)
    b.d('#ffcc87', x - 2 + v, y - h - v)
  }
  if (lit)
    for (const u of w > 15 ? [0.2, 0.6] : [0.35]) {
      b.d(line, x + R(w * u) - 1, y - R(h * 0.72) - 1, 5, 6)
      b.d('#fff3bb', x + R(w * u), y - R(h * 0.72), 3, 4)
    }
}

function tree({ d, disk }, x, y, r) {
  d(line, x, y - r, 2, r + 2)
  disk(line, x, y - r * 1.8, r + 1)
  disk('#574550', x, y - r * 1.8, r)
  disk('#8a6656', x - r * 0.25, y - r * 2, r * 0.7)
  disk('#e0a873', x - r * 0.4, y - r * 2.2, r * 0.3)
}

/** The tower that is both: crooked, with a balcony on one side and a round window on the other. */
function tower(b, x) {
  const y = near(x) + 3
  for (let v = 0; v < 62; v++) {
    const lean = R(3 * S(v * 0.05))
    b.d(line, x - 11 + lean, y - v, 24, 1)
    b.d('#c98a70', x - 10 + lean, y - v, 14, 1)
    b.d('#94505a', x + 4 + lean, y - v, 8, 1)
    b.d('#ffcc87', x - 10 + lean, y - v)
  }
  for (let v = 0; v < 25; v++) {
    const half = R(15 * (1 - v / 25))
    b.d(line, x - half + 3, y - 62 - v, 2 * half + 2, 1)
    if (half > 1) b.d('#5a4a78', x - half + 4, y - 62 - v, 2 * half, 1)
    if (half > 1) b.d('#ffcc87', x - half + 4, y - 62 - v)
  }
  b.d(line, x - 17, y - 34, 12, 3)
  b.d('#ffcc87', x - 17, y - 34, 11, 1)
  b.d(line, x - 4, y - 53, 11, 10)
  b.d('#fff3bb', x - 3, y - 52, 9, 8)
  b.d(line, x + 1, y - 52, 1, 8)
  b.disk(line, x + 3, y - 24, 4)
  b.disk('#8fc0c4', x + 3, y - 24, 3)
}

/** Paints everything from `x0` on, `wide` pixels. The lake lies at `lake`, the sun goes down at `sun`. */
export function finished(b, { x0, wide, sun, lake, town, tower: high }) {
  const { d } = b
  heavens(b, x0, wide, sun)
  for (let x = x0; x < x0 + wide; x++) {
    const y = far(x)
    d('#8d5570', x, y, 1, down - y)
    d('#ffb27e', x, y, 1, 2)
    if (speck(x, 3, 92) < 0.35) d('#a4637a', x, y + 4 + R(speck(x, 4, 92) * 22), 1, 5)
    // Woods along the far crest.
    if (S(x * 0.031) > 0.35) d('#6d4468', x, y - 3 - R(3 * speck(x >> 1, 5, 92)), 1, 7)
  }
  // The lake fills the valley between the rows of hills, and the sun lies on it.
  const [from, to, level] = lake
  for (let x = from; x < to; x++) {
    d('#c9756c', x, level, 1, down - level)
    d('#ffd998', x, level)
  }
  for (let v = 1; v < 60; v++)
    for (let n = 0; n < 6; n++) {
      const u = from + R(speck(n, v, 93) * (to - from))
      const long = 4 + R(speck(n, v, 94) * 16)
      d(speck(n, v, 95) < 0.6 ? '#e39a72' : '#a75d70', u, level + v, Math.min(long, to - u), 1)
    }
  for (let v = 1; v < 40; v += 2)
    d('#fff3bb', sun - 14 + R(5 * S(v * 1.7)), level + v, 26 - R(v * 0.4), 1)
  for (let x = x0; x < x0 + wide; x++) {
    const y = near(x)
    // Fields, each of them another colour, combed down the slope.
    const field = Math.floor((x + 9 * S(x * 0.03)) / 57)
    const tones = [
      ['#8a7a5c', '#a8905f'],
      ['#7a5563', '#94656a'],
      ['#6f7560', '#8c8c66'],
    ][((field % 3) + 3) % 3]
    d(tones[0], x, y, 1, down - y)
    for (let v = 8 + (x % 7); v < 90; v += 9) d(tones[1], x, y + v, 1, 3)
    d('#fff3bb', x, y)
    d('#e8b070', x, y + 1, 1, 3)
    // The road, where the drawing had its dashes.
    const way = y + 9 + R(3 * S(x * 0.05))
    d('#f0c48a', x, way, 1, 4)
    d(line, x, way + 4)
  }
  for (let n = 0; n < 40; n++) {
    const x = x0 + R(speck(n, 6, 96) * wide)
    if (town.some(([at]) => Math.abs(at + 8 - x) < 20) || Math.abs(x - high) < 26) continue
    tree(b, x, near(x) + 2 + R(speck(n, 7, 96) * 3), 5 + R(speck(n, 8, 96) * 4))
  }
  for (const [x, w, tall] of town) house(b, x, w, tall)
  tower(b, high)
}
