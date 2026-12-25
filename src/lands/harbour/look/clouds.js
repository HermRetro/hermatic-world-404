import { rolling } from '../../kit/behind/marks.js'

// Cumulus as it is seen from beside and above: heaped lumps with light on their left shoulders and one flat,
// torn foot. Every lump of a heap is drawn in four turns, so that they grow together into one cloud.
const R = Math.round
const period = 1120

/** One cloud, `wide` to each side of `x` and `high` over its foot. `under` closes it below as well. */
export function heap({ d, disk, rnd }, x, foot, wide, high, c, under = 0) {
  const lumps = []
  const many = 5 + R(wide / 16)
  for (let n = 0; n < many; n++) {
    const t = (n + 0.5 + 0.5 * (rnd() - 0.5)) / many
    const u = (t * 2 - 1) * 0.86
    // Highest a little left of the middle, and never twice the same height.
    const up = (1 - Math.abs(u + 0.18) ** 1.7) * (0.55 + 0.6 * rnd())
    lumps.push([x + u * wide, foot - Math.max(0.1, up) * high * 0.72, (0.16 + 0.12 * rnd()) * wide + 5])
  }
  const all = (tone, dx, dy, grow) => {
    for (const [u, v, r] of lumps) disk(tone, R(u + dx), R(v + dy), R(r * grow), R(r * 0.82 * grow))
  }
  all(c.rim, 0, 0, 1)
  all(c.lit, 1, 2, 1)
  all(c.body, 3, 6, 0.98)
  all(c.shade, 5, 15, 0.93)
  if (!under) {
    // Its foot is lost in the bank it stands in: without this the lowest lumps keep a rim all the way round.
    for (const [u, v, r] of lumps) {
      const from = R(Math.max(v + r * 0.2, foot - r * 0.4))
      for (let y = from; y < foot + r; y += 2) {
        const torn = R((y - from) * 0.5 + 4 * rnd())
        d(c.shade, R(u - r) - torn, y, R(2 * r) + 2 * torn, 2)
      }
    }
    return
  }
  // Seen from below: a flat bottom with a few lumps, warm when the sun is low.
  for (const [u, , r] of lumps) {
    disk(c.shade, R(u), foot + 2, R(r * 1.15), R(under * (0.5 + 0.5 * rnd())))
    disk(c.belly, R(u + 3), foot + R(under * 0.45), R(r * 0.7), R(under * 0.22))
  }
}

/** Long thin streaks, high up and very far away. */
export const streaks = ({ c, many = 16, high = 150, seed = 0 }) => ({
  period,
  seed,
  up: high,
  down: 10,
  over: null,
  under: null,
  ground: () => 0,
  *paint({ d, rnd }) {
    for (let n = 0; n < many; n++) {
      const x = ((n + rnd()) * period) / many
      const y = -20 - rnd() * (high - 40)
      const long = 40 + rnd() * 120
      for (let j = 0; j < 4; j++) {
        const cut = (0.2 + 0.25 * rnd()) * long * (j % 3 ? 0.6 : 1)
        d(j ? c.body : c.rim, R(x + cut * (j - 1) * 0.5), R(y + j * 2), R(long - cut), j === 1 ? 2 : 1)
      }
    }
  },
})

const needles = [
  [170, 118, 26],
  [420, 164, 34],
  [860, 96, 40],
]

// A rock like those she stands on, thin as a tooth from here, with somebody at home.
function needle(b, x, tall, wide, c) {
  for (let v = 0; v < tall + 60; v++) {
    const t = v / tall
    const half = wide * (0.62 - 0.3 * Math.sin(Math.min(1, t) * 2.6) + 0.12 * Math.sin(v * 0.21) * 0.4)
    const y = -tall + v
    b.d(c.rock, R(x - half), y, R(2 * half))
    b.d(c.stone, R(x - half), y, R(half * 0.8))
    b.d(c.edge, R(x - half), y, v % 17 < 12 ? 2 : 1)
  }
  for (let u = -0.5; u < 0.5; u += 0.17)
    b.d(c.rock, R(x + u * wide * 0.8), -tall + 6, 1, R(tall * (0.5 + u * 0.6)))
  b.d(c.moss, R(x - wide * 0.62), -tall - 1, R(wide * 1.24), 2)
  // A hut with a pitched roof and a stick with a flag.
  const hut = R(x - wide * 0.2)
  b.d(c.rock, hut - 6, -tall - 9, 12, 8)
  for (let n = 0; n < 5; n++) b.d(c.stone, hut - 8 + n * 1.6, -tall - 10 - n, 16 - n * 3.2)
  b.d(c.lamp, hut - 2, -tall - 7, 3, 3)
  b.d(c.rock, hut + 11, -tall - 22, 1, 21)
  b.d(c.flag, hut + 12, -tall - 22, 6, 3)
}

function line(b, from, to, c) {
  const [[x, tall], [X, high]] = [from, to]
  const steps = Math.abs(X - x)
  for (let n = 0; n <= steps; n += 2) {
    const t = n / steps
    const y = -tall - 14 + (tall - high) * t + 4 * 17 * t * (1 - t)
    b.d(c.rope, x + n, R(y), 2, 1)
    if (n % 34 === 16) b.d(n % 68 === 16 ? c.flag : c.lamp, x + n, R(y) + 1, 3, n % 68 === 16 ? 4 : 2)
  }
}

/** Bank behind bank. `rocks` lets three needles stand in it that are tied to each other. */
export function banks({
  c,
  rows = 2,
  high = 46,
  wide = 80,
  many = 11,
  rocks = false,
  seed = 0,
  down = 300,
}) {
  const swell = rolling(
    period,
    [
      [2, 9],
      [5, 5],
    ],
    seed,
  )
  return {
    period,
    seed,
    up: rocks ? 200 : high + 60,
    down,
    over: null,
    under: c.deep,
    ground: () => -6,
    *paint(b) {
      if (rocks) {
        line(b, needles[0], needles[1], c)
        line(b, needles[1], needles[2], c)
        for (const [x, tall, w] of needles) needle(b, x, tall, w, c)
        yield
      }
      for (let row = 0; row < rows; row++) {
        const foot = row * 34
        for (let x = 0; x < period; x += 2)
          b.d(c.shade, x, R(foot + 14 + swell(x + row * 311)), 2, down - foot)
        for (let n = 0; n < many; n++) {
          const x = ((n + 0.2 + 0.6 * b.rnd()) * period) / many
          const w = wide * (0.6 + 0.7 * b.rnd())
          heap(
            b,
            x,
            R(foot + 14 + swell(x + row * 311)),
            w,
            high * (0.5 + 0.7 * b.rnd()) * (row ? 0.75 : 1),
            c,
          )
          yield
        }
      }
      // Downwards everything is lost in one tone.
      for (let v = 0; v < 90; v += 3)
        for (let x = (v * 7) % 13; x < period; x += 13)
          if (b.rnd() < v / 90) b.d(c.deep, x, rows * 34 + 20 + v, 13, 3)
      b.d(c.deep, 0, rows * 34 + 110, period, down)
    },
  }
}

/** The light under the clouds: nothing but white, and slow shafts in it. */
export const milk = ({ c, seed = 0 }) => ({
  period: 560,
  seed,
  up: 700,
  down: 400,
  over: null,
  under: null,
  ground: () => 0,
  *paint({ d, rnd }) {
    d(c.veil, 0, -700, 560, 1100)
    for (let n = 0; n < 7; n++) {
      const x = ((n + rnd() * 0.7) * 560) / 7
      const wide = 14 + rnd() * 30
      for (let v = 0; v < 900; v += 2) {
        const thin = 1 - v / 900
        d(c.ray, R(x - v * 0.32), -700 + v, R(wide * (0.6 + 0.5 * (1 - thin))), 2)
      }
      yield
    }
  },
})
