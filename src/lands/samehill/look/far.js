import { hull, limb, rolling } from '../../kit/behind/marks.js'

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

/**
 * Hills that stand out of the fog in a row, each with its lamp and its tree, from as large as a house to as
 * small as a crumb. `from` is where the first and nearest stands, in pixels of the layer. The ninth is dark.
 */
export function hillsInARow({ body, shade, rim, lamp, from, period = 2560, many = 9 }) {
  const hills = []
  let x = 0
  for (let n = 0; n < many; n++) {
    const tall = R(62 * 0.72 ** n + 3)
    hills.push({ x: from - x - tall * 1.5, tall })
    x += tall * 2.5 + 11
  }
  return {
    period,
    up: 146,
    down: 40,
    over: null,
    under: null,
    ground: () => 0,
    *paint(b) {
      // The row is longer than what is left of the sheet, so it goes on at both ends of it.
      const all = hills.flatMap((hill, n) =>
        [-period, 0, period].map((on) => ({ ...hill, x: hill.x + on, n })),
      )
      for (const { x, tall, n } of all) {
        // The feet go down behind the sea of fog, wherever its surface is seen from above.
        const [half, high] = [tall * 1.35 + 24, tall + 40]
        for (let u = -R(half); u <= half; u++) {
          const y = R(40 - high * 0.5 * (1 + Math.cos((Math.PI * u) / half)))
          b.d(u > half * 0.2 ? shade : body, x + u, y, 1, 40 - y)
          if (tall > 5) b.d(rim, x + u, y, 1, 1)
        }
        const size = tall / 62
        if (tall > 7) {
          const u = x - tall * 0.2
          b.d(body, u, -tall * 1.5, Math.max(1, R(4 * size)), tall * 0.6)
          for (const [dx, dy, r] of [
            [-9, -100, 13],
            [8, -106, 15],
            [-2, -118, 12],
            [16, -92, 9],
          ])
            b.disk(shade, u + dx * size, dy * size, Math.max(1, r * size))
        }
        const v = -tall - Math.max(1, R(17 * size))
        const u = x + tall * 0.2
        if (tall > 9) b.d(body, u, v, Math.max(1, R(2 * size)), -tall - v + 1)
        if (n === many - 1) continue
        const r = Math.max(1, R(3 * size))
        for (const [grow, tone] of [
          [3, lamp[0]],
          [1.8, lamp[1]],
        ])
          if (tall > 7) b.disk(tone, u + 1, v, r * grow)
        b.d(lamp[2], u, v - r / 2, Math.max(1, r), Math.max(1, r))
      }
    },
  }
}

/** Two poles with a knob on each, leaning a little apart. Nothing else about them can be made out. */
export function stalks({ tone, rim, pairs, period = 1280, up = 330, down = 200 }) {
  return {
    period,
    up,
    down,
    over: null,
    under: null,
    ground: () => 0,
    *paint(b) {
      for (const [x, tall, lean] of pairs) {
        const points = [
          [x, down, 8],
          [x + lean * 0.12, -tall * 0.35, 6.5],
          [x + lean * 0.5, -tall * 0.75, 6],
          [x + lean, -tall, 5.5],
        ]
        limb(b, rim, points, 0, -1)
        limb(b, tone, points)
        b.disk(rim, x + lean - 1, -tall - 5, 13)
        b.disk(tone, x + lean, -tall - 4, 12.5)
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
