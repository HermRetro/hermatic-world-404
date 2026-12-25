import { hull, rolling } from '../../kit/behind/marks.js'

// What there is behind the hill: an evening nobody is under any more, fog with a surface like a sea, and in
// it the shapes of things that are much too large.
const R = Math.round
const S = Math.sin

/** Bands of colour, `[height above the ground of the layer, tone]` from the top, that meet in a loose weave. */
export function evening({ bands, up, down = 200, period = 1280, stars = 0, seed = 0 }) {
  const line = rolling(
    period,
    [
      [1, 6],
      [3, 4],
      [7, 2],
    ],
    seed,
  )
  return {
    period,
    seed,
    up,
    down,
    over: bands[0][1],
    under: bands.at(-1)[1],
    ground: () => 0,
    *paint({ d, rnd }) {
      d(bands[0][1], 0, -up, period, up + down)
      for (const [n, [high, tone]] of bands.slice(1).entries()) {
        for (let x = 0; x < period; x += 2) {
          const y = R(-high + line(x * 2 + n * 173) * 0.7)
          d(tone, x, y, 2, down - y)
          for (let j = 0; j < 5; j++)
            if ((x / 2 + j) % (j < 2 ? 2 : 4) === 0) d(tone, x, y - 2 - j * 3, 2, 1)
        }
        yield
      }
      for (let n = 0; n < stars; n++) {
        const [x, y] = [rnd() * period, -up + rnd() ** 1.6 * up * 0.75]
        d(rnd() < 0.2 ? '#fff3bb' : '#8ea3bd', x, y, rnd() < 0.15 ? 2 : 1, 1)
      }
    },
  }
}

/** Long flat banks with steps in their edge, one before the other, and light on the upper side of each. */
export function sea({ tones, rim, up = 60, down = 420, period = 1280, seed = 0, high = 8 }) {
  const lines = tones.map((_, n) =>
    rolling(
      period,
      [
        [2, high],
        [5, high * 0.5],
        [13, high * 0.22],
      ],
      seed + n,
    ),
  )
  const step = 4
  const edge = (n, x) => R(lines[n](Math.floor(x / 8) * 8) / 2) * 2 + n * 26
  return {
    period,
    seed,
    up,
    down,
    over: null,
    under: tones.at(-1),
    ground: (x) => edge(0, x),
    *paint({ d, rnd }) {
      for (const [n, tone] of tones.entries()) {
        for (let x = 0; x < period; x += step) {
          const y = edge(n, x)
          d(tone, x, y, step, down - y)
          d(rim[n], x, y, step, n ? 1 : 2)
        }
        for (let i = 0; i < 26; i++) {
          const x = rnd() * period
          const y = edge(n, x) + 5 + rnd() * 20
          d(rim[n], x, y, 24 + rnd() * 90, 1)
        }
        yield
      }
    },
  }
}

/** Ground that is only guessed at: a long back, and what may be pines on it. */
export function guessed({ tones, high = 34, down = 300, period = 1280, seed = 0, pines = 9 }) {
  const lines = tones.map((_, n) =>
    rolling(
      period,
      [
        [1, high * 0.7],
        [3, high * 0.4],
        [8, 3],
      ],
      seed + 7 * n,
    ),
  )
  const y0 = (n, x) => R(lines[n](x)) + n * 46
  return {
    period,
    seed,
    up: high * 2 + 110,
    down,
    over: null,
    under: tones.at(-1),
    ground: (x) => y0(0, x),
    *paint(b) {
      for (const [n, tone] of tones.entries()) {
        for (let i = 0; i < pines - n * 3; i++) {
          const x = b.rnd() * period
          const tall = (30 + b.rnd() * 46) * (n ? 1.25 : 1)
          const foot = y0(n, x) + 4
          b.d(tone, x - 1, foot - tall, 3, tall)
          for (let j = 1; j < 6; j++) {
            const half = j * tall * 0.055 + 2
            const y = foot - tall + j * tall * 0.15
            hull(b, tone, [
              [x - half, y],
              [x, y - tall * 0.16],
              [x + half + 1, y],
            ])
          }
        }
        for (let x = 0; x < period; x += 2) {
          const y = y0(n, x)
          b.d(tone, x, y, 2, down - y)
          for (let j = 1; j < 4; j++) if ((x / 2 + j) % 3 === 0) b.d(tone, x, y - j * 2, 2, 1)
        }
        yield
      }
    },
  }
}

/** Air that is all fog: lighter where its surface is, thicker and darker towards the ground. */
export function body({ tones, rim, every = 34, down = 520, period = 1280 }) {
  const line = rolling(period, [
    [2, 5],
    [5, 3],
    [11, 2],
  ])
  const surface = (x) =>
    R(3 * S((x * 2 * Math.PI * 4) / period) + 2 * S((x * 2 * Math.PI * 11) / period))
  return {
    period,
    up: 30,
    down,
    over: null,
    under: tones.at(-1),
    ground: () => 0,
    *paint({ d, rnd }) {
      for (let x = 0; x < period; x += 4) {
        const y = surface(x)
        d(tones[0], x, y, 4, down - y)
        d(rim, x, y, 4, 2)
      }
      for (const [n, tone] of tones.slice(1).entries()) {
        for (let x = 0; x < period; x += 4) {
          const y = R((every * (n + 1) * (1 + n * 0.12) + line(x + n * 211) * 1.4) / 2) * 2
          d(tone, x, y, 4, down - y)
          for (let j = 1; j < 5; j++)
            if ((x / 4 + j) % (j < 3 ? 2 : 4) === 0) d(tone, x, y - j * 4, 4, 2)
        }
        yield
      }
      for (let n = 0; n < 60; n++) {
        const y = 10 + rnd() * 330
        const tone = tones[Math.max(0, Math.min(tones.length - 1, Math.floor(y / every) - 1))]
        d(tone, rnd() * period, y, 40 + rnd() * 130, 2 + rnd() * 3)
      }
    },
  }
}
