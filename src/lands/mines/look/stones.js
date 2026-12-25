import { ink } from '../../../art/brush.js'
import { sprite } from '../../kit/parts/rides/art.js'

// The three voices as crystals. One tells them by their shape first: a broad stump with a flat top, two blades
// like an open book, a thin needle that leans. The notches in the foot say the same once more.
const R = Math.round

// From the shade to the edge the light lies on. `lit` is the same stone while it sounds, `spent` after that,
// until its light has filled up again from the foot.
export const tones = {
  low: {
    spent: ['#1d1636', '#2a1f48', '#372a58', '#41306e', '#605878'],
    dull: ['#2a1f48', '#41306e', '#694aa0', '#8f62b8', '#c9a4ea'],
    lit: ['#694aa0', '#8f62b8', '#c9a4ea', '#ead6fb', '#ffffff'],
    glow: 0x8f62b8,
  },
  middle: {
    spent: ['#0b1a30', '#102a40', '#17415c', '#1f5368', '#4b7a88'],
    dull: ['#0e2440', '#17415c', '#2f7f97', '#4fb8c9', '#b6f2f5'],
    lit: ['#2f7f97', '#4fb8c9', '#94e6ec', '#d8fbff', '#ffffff'],
    glow: 0x4fb8c9,
  },
  high: {
    spent: ['#2a1834', '#41234b', '#57325c', '#6d3f73', '#92708c'],
    dull: ['#41234b', '#6d3f73', '#a8628f', '#d88fb8', '#ffd9e6'],
    lit: ['#a8628f', '#d88fb8', '#f3bcd6', '#ffe9ef', '#ffffff'],
    glow: 0xe8a2c8,
  },
}
export const notches = { low: 1, middle: 2, high: 3 }

// A face between two edges that run from foot to top, each `[x at the foot, x at the top]`, shaded in columns.
function shaft({ d }, foot, top, left, right, [shade, dark, face, light, rim], cut = 0) {
  for (let y = top; y < foot; y++) {
    const u = (foot - y) / (foot - top)
    const a = R(left[0] + (left[1] - left[0]) * u)
    const z = R(right[0] + (right[1] - right[0]) * u)
    // The top is cut slantwise.
    const from = a + R(Math.max(0, cut - (y - top)) * 1.3)
    const w = z - from
    if (w < 1) continue
    const wide = z - a
    d(ink, from - 1, y, w + 2)
    d(face, from, y, w)
    d(light, from, y, Math.max(0, R(a + wide * 0.3) - from))
    d(dark, R(a + wide * 0.62), y, z - R(a + wide * 0.62))
    d(shade, R(a + wide * 0.86), y, z - R(a + wide * 0.86))
    d(rim, from, y, 1)
    if (y < top + cut) d(rim, from, y, 2)
  }
  if (!cut) {
    const [a, z] = [R(left[1]), R(right[1])]
    d(rim, a, top, z - a, 1)
    d(light, a + 1, top + 1, z - a - 3, 2)
  }
}

const shapes = {
  low(b, w, h, t) {
    const m = w / 2
    shaft(b, h, R(h * 0.55), [m - w * 0.46, m - w * 0.5], [m - w * 0.12, m - w * 0.2], t)
    shaft(b, h, R(h * 0.42), [m + w * 0.14, m + w * 0.2], [m + w * 0.44, m + w * 0.5], t)
    shaft(b, h, 2, [m - w * 0.3, m - w * 0.26], [m + w * 0.32, m + w * 0.27], t)
    shaft(b, h, R(h * 0.74), [m - w * 0.2, m - w * 0.22], [m + w * 0.08, m + w * 0.04], t)
  },
  middle(b, w, h, t) {
    const m = w / 2
    shaft(b, h, 5, [m - 2, m + w * 0.1], [m + w * 0.22, m + w * 0.5], t, R(h * 0.14))
    shaft(b, h, 1, [m - w * 0.22, m - w * 0.5], [m + 2, m - w * 0.08], t, R(h * 0.1))
    for (let y = R(h * 0.3); y < h; y++) b.d(t[4], m, y, 1, 1)
    shaft(b, h, R(h * 0.8), [m - w * 0.36, m - w * 0.42], [m - w * 0.16, m - w * 0.24], t, 3)
  },
  high(b, w, h, t) {
    const m = w / 2
    shaft(b, h, R(h * 0.5), [m - w * 0.34, m - w * 0.46], [m - w * 0.12, m - w * 0.38], t, 5)
    shaft(b, h, R(h * 0.64), [m + w * 0.12, m + w * 0.4], [m + w * 0.32, m + w * 0.5], t, 4)
    shaft(b, h, 0, [m - w * 0.17, m + w * 0.2], [m + w * 0.2, m + w * 0.28], t, 8)
  },
}
// Wide and high, for a great one, a middle one and a small one.
const sizes = {
  low: [
    [58, 46],
    [38, 30],
    [20, 16],
  ],
  middle: [
    [54, 66],
    [36, 42],
    [18, 22],
  ],
  high: [
    [38, 78],
    [26, 50],
    [14, 26],
  ],
}

function marks({ d }, voice, m, foot) {
  const many = notches[voice]
  for (let n = 0; n < many; n++) {
    const x = R(m + (n - (many - 1) / 2) * 5) - 1
    d(ink, x - 1, foot - 10, 4, 7)
    d(tones[voice].dull[4], x, foot - 9, 2, 5)
  }
}

const drawings = new Map()
/** `{ w, h, dull, lit, spent }` of a stone; the last three are sprites. `size` 0 is as tall as a door, 2 as tall as a cup. */
export function stone(voice, size) {
  const key = voice + size
  if (!drawings.has(key)) {
    const [w, h] = sizes[voice][size]
    const drawn = (t) =>
      sprite(w + 4, h + 2, (b) => {
        shapes[voice](b, w + 4, h + 2, t)
        if (size < 2) marks(b, voice, (w + 4) / 2, h + 2)
      })
    const { dull, lit, spent } = tones[voice]
    drawings.set(key, { w, h, dull: drawn(dull), lit: drawn(lit), spent: drawn(spent) })
  }
  return drawings.get(key)
}

/** A stone split down the middle, one half for each of two voices. */
export function twinned(voices) {
  const key = voices.join()
  if (!drawings.has(key)) {
    const half = (n, t) =>
      sprite(34, 32, (b) => {
        if (n) shaft(b, 32, 3, [18, 20], [31, 28], t, 4)
        else shaft(b, 32, 0, [3, 6], [16, 14], t, 5)
        const many = notches[voices[n]]
        for (let k = 0; k < many; k++) {
          b.d(ink, (n ? 21 : 6) + k * 3, 21, 2, 6)
          b.d(t[4], (n ? 21 : 6) + k * 3, 21, 1, 5)
        }
      })
    drawings.set(key, {
      w: 32,
      h: 32,
      halves: voices.map((voice, n) => ({
        voice,
        dull: half(n, tones[voice].dull),
        lit: half(n, tones[voice].lit),
      })),
    })
  }
  return drawings.get(key)
}
