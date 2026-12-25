import { hull, rolling } from '../../kit/behind/marks.js'

// The only place under the ground that has a sky. It is brightest low down, where the ground must once
// have been, and in front of it lie heaps of what came down before: roofs, wheels, a clock face.
const R = Math.round
const S = Math.sin
// How long the air is before it begins again.
const period = 1280

/** Bands of air, darker upwards, that meet in a loose weave. */
export function air({ tones, high = 420, low = 160, every = 46 }) {
  const line = rolling(period, [
    [1, 7],
    [3, 4],
    [8, 2],
  ])
  return {
    period,
    up: high,
    down: low,
    over: tones[0],
    under: tones.at(-1),
    ground: () => 0,
    *paint({ d }) {
      d(tones[0], 0, -high, period, high + low)
      for (const [n, tone] of tones.slice(1).entries())
        for (let x = 0; x < period; x += 2) {
          const y = R(low - (tones.length - 1 - n) * every + line(x + n * 210) * 0.6)
          d(tone, x, y, 2, low - y)
          for (let j = 0; j < 5; j++)
            if ((x / 2 + j) % (j < 2 ? 2 : 4) === 0) d(tone, x, y - 2 - j * 3, 2, 1)
        }
    },
  }
}

// Things as large as houses, half sunk, all cut straight. x, y is the middle of their foot.
const sunk = {
  roof(b, { body, shade, rim }, x, y, h) {
    const w = h * 0.8
    hull(b, body, [
      [x - w, y],
      [x - w, y - h * 0.45],
      [x - w * 0.2, y - h],
      [x + w * 0.9, y - h * 0.5],
      [x + w * 0.9, y],
    ])
    hull(b, shade, [
      [x - w * 0.2, y],
      [x - w * 0.2, y - h],
      [x + w * 0.9, y - h * 0.5],
      [x + w * 0.9, y],
    ])
    const [u, v] = [x + w * 0.36, y - h * 1.02]
    b.d(shade, u, v, 9, h * 0.34)
    b.d(body, u, v, 3, h * 0.34)
    b.d(rim, u - 1, v, 11, 2)
    b.line(rim, x - w - 4, y - h * 0.4, x - w * 0.2, y - h - 1, 2)
    b.line(rim, x - w * 0.2, y - h - 1, x + w * 0.9 + 4, y - h * 0.46, 2)
    b.d(shade, x - w * 0.72, y - h * 0.38, w * 0.26, h * 0.18)
  },
  wheel(b, { body, shade, rim }, x, y, h) {
    const r = R(h * 0.5)
    const v = y - r * 0.8
    b.disk(rim, x, v, r)
    b.disk(body, x, v + 1, r - 1)
    b.disk(shade, x, v, r - 5)
    for (let n = 0; n < 5; n++) {
      const a = 0.3 + (n * Math.PI) / 5
      b.line(body, x - r * Math.cos(a), v - r * S(a), x + r * Math.cos(a), v + r * S(a), 3)
    }
    b.disk(rim, x, v, 4)
    b.disk(body, x, v + 1, 3)
  },
  clock(b, { body, shade, rim }, x, y, h) {
    const r = R(h * 0.42)
    const v = y - r * 0.9
    b.disk(shade, x, v, r + 3)
    b.disk(rim, x, v, r + 1)
    b.disk(body, x, v + 1, r)
    for (let n = 0; n < 12; n++) {
      const a = (n * Math.PI) / 6
      b.d(rim, x + (r - 5) * Math.cos(a) - 1, v + (r - 5) * S(a) - 1, 2, 2)
    }
    b.line(rim, x, v, x + r * 0.5, v - r * 0.35, 2)
    b.line(rim, x, v, x - r * 0.1, v - r * 0.72, 2)
  },
  // A stack of sheets as high as a tower, cut off with a ruler.
  sheets(b, { body, shade, rim }, x, y, h) {
    const w = h * 0.36
    for (let v = 0; v < h; v += 5) {
      const off = R(4 * S(v * 0.7 + x))
      b.d(v % 15 ? body : shade, x - w + off, y - v - 5, 2 * w, 5)
      b.d(rim, x - w + off, y - v - 5, 2 * w * (v % 10 ? 0.4 : 0.9), 1)
    }
  },
  chair(b, { body, rim }, x, y, h) {
    const w = h * 0.24
    b.d(body, x - w, y - h, 5, h)
    b.d(body, x + w, y - h * 0.5, 5, h * 0.5)
    b.d(body, x - w, y - h * 0.5, 2 * w + 5, 6)
    b.d(rim, x - w, y - h * 0.5, 2 * w + 5, 1)
    for (const v of [0.94, 0.76]) b.d(body, x - w - h * 0.12, y - h * v, h * 0.14, 5)
    b.d(rim, x - w, y - h, 5, 1)
  },
}

/** A row of heaps. `things` names what sticks out of them, from left to right,
 * null is a gap. After `long` pixels it begins again. */
export function heaps({ tones, high, things, tall, seed = 0, down = 420, long: period = 1280 }) {
  const line = rolling(
    period,
    [
      [2, high * 0.5],
      [3, high * 0.34],
      [7, high * 0.16],
      [31, 2],
    ],
    seed,
  )
  return {
    period,
    seed,
    up: high + tall + 40,
    down,
    over: null,
    under: tones.shade,
    ground: line,
    *paint(b) {
      for (const [n, name] of things.entries()) {
        if (!name) continue
        const x = ((n + 0.5) * period) / things.length + 30 * S(n * 5 + seed)
        sunk[name](b, tones, R(x), R(line(x) + tall * 0.16), R(tall * (0.72 + 0.28 * S(n * 3 + seed))))
        yield
      }
      for (let x = 0; x < period; x++) {
        // The heaps are made of small things too: their line is never quite smooth.
        const bit = Math.floor(x / 7)
        const y = R(line(x) + 3 * S(bit * 12.9 + seed))
        b.d(tones.body, x, y, 1, down - y)
        b.d(tones.rim, x, y)
        const fold = R(line(x * 2 + 300) * 0.5 + high * 0.5 + 30)
        b.d(tones.shade, x, y + fold, 1, down - y - fold)
      }
      yield
      for (let n = 0; n < 60; n++) {
        const x = b.rnd() * period
        b.d(tones.rim, x, line(x) + 8 + b.rnd() * high, 2 + b.rnd() * 5, 1)
      }
    },
  }
}
