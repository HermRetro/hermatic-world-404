import { airs } from '../tones.js'
import { limb, rolling } from '../marks.js'

const R = Math.round
const S = Math.sin
const period = 1280

/** One flat tone behind everything, with a paler mist low down. Use it as the farthest layer. */
export function hollow({ air = airs.deep.far, high = 460, low = 200 } = {}) {
  const line = rolling(period, [
    [2, 13],
    [5, 6],
    [11, 3],
  ])
  return {
    period,
    up: high,
    down: low,
    over: air.shade,
    under: air.mist,
    ground: () => 0,
    *paint({ d }) {
      d(air.shade, 0, -high, period, high)
      const bands = [air.body, air.back, air.mist]
      for (const [i, color] of bands.entries())
        for (let x = 0; x < period; x += 2) {
          const y = R(-250 + i * 105 + line(x + i * 170))
          d(color, x, y, 2, low - y)
          // The tones meet in a loose weave, the way the evening sky does.
          for (let j = 0; j < 6; j++)
            if ((x / 2 + j) % (j < 3 ? 2 : 4) === 0) d(color, x, y - 2 - j * 2, 2, 1)
        }
    },
  }
}

/**
 * A great cave: pillars from floor to roof, teeth of rock, a rolling floor and
 * shafts of light. `pillars`, `spikes` and `shafts` say how many of each there
 * are, `roof` how high it is above the floor. `roof: 0` leaves only the floor.
 */
export function cavern({
  air = airs.deep.mid,
  pillars = 5,
  spikes = 34,
  shafts = 3,
  roof = 215,
  down = 150,
  light = '#8fd4e0',
  seed = 0,
} = {}) {
  const up = roof + 130
  const floor = rolling(
    period,
    [
      [2, 9],
      [5, 5],
      [13, 2.5],
      [29, 1],
    ],
    seed,
  )
  const lid = rolling(
    period,
    [
      [3, 15],
      [7, 8],
      [17, 3],
      [41, 1.5],
    ],
    seed + 9,
  )

  function pillar(b, x, wide) {
    const { d, rnd } = b
    const top = R(-roof + lid(x))
    const foot = R(floor(x)) + 6
    const waist = 0.35 + rnd() * 0.3
    const lean = (rnd() - 0.5) * 14
    let notch = 0
    for (let y = top; y < foot; y++) {
      const v = (y - top) / (foot - top)
      const flare = 1.5 * Math.exp(-(y - top) / 26) + 0.9 * Math.exp(-(foot - y) / 16)
      const w =
        wide * (0.62 + 0.38 * Math.abs(v - waist) + flare) + 1.5 * S(y * 0.21) + 1.2 * S(y * 0.47 + x)
      const mid = x + lean * S(v * 3)
      // Beds of rock: every so often a course juts out over the one below.
      if (notch-- < -7 - rnd() * 16) notch = 2
      const out = notch >= 0 ? 2 : 0
      d(air.body, mid - w - out, y, 2 * (w + out))
      d(air.shade, mid + w * 0.28, y, w * 0.72 + out)
      if (notch === 0) d(air.shade, mid - w * 0.7, y, w * (0.5 + rnd()))
      if (rnd() < 0.72) d(air.rim, mid - w - out, y, notch === 2 ? 5 : 1)
    }
  }

  function tooth({ d, rnd }, x, long, half) {
    const y0 = R(-roof + lid(x)) - 2
    for (let j = 0; j < long; j++) {
      const w = half * (1 - j / long) ** 1.4
      d(air.body, x - w, y0 + j, 2 * w + 1)
      if (w > 1) d(air.rim, x - w, y0 + j, Math.max(1, w * 0.45))
    }
    if (rnd() < 0.3) d(air.rim, x, y0 + long + 1, 1, 2)
  }

  function shaft({ d }, x, wide, long) {
    for (let j = 0; j < long; j += 2) {
      const grow = j * 0.12
      const u = x - j * 0.34
      d(light + '0d', u - grow, -roof - 20 + j, wide + grow * 2, 2)
      d(light + '0f', u + wide * 0.3, -roof - 20 + j, wide * 0.45 + grow, 2)
    }
  }

  return {
    period,
    seed,
    up,
    down,
    over: roof ? air.shade : null,
    under: air.shade,
    ground: floor,
    *paint(b) {
      const { d, rnd, disk } = b
      for (let n = 0; roof && n < shafts; n++)
        shaft(b, ((n + 0.35 + rnd() * 0.4) * period) / shafts, 12 + rnd() * 20, roof + 30)
      yield
      for (let x = 0; x < period; x += 1) {
        const y = R(floor(x + 300) * 1.5) - 26
        d(air.mist, x, y, 1, 60)
      }
      yield
      for (let n = 0; roof && n < pillars; n++) {
        pillar(b, ((n + 0.2 + rnd() * 0.6) * period) / pillars, 13 + rnd() * 17)
        yield
      }
      if (roof) {
        for (let n = 0; n < spikes; n++) tooth(b, rnd() * period, 8 + rnd() ** 2 * 62, 3 + rnd() * 5)
        for (let x = 0; x < period; x++) {
          const y = R(-roof + lid(x))
          d(air.shade, x, -up, 1, y + up)
          d(air.body, x, y - 5 - 2 * S(x * 0.3), 1, 6 + 2 * S(x * 0.3))
          if (rnd() < 0.8) d(air.rim, x, y, 1, 1)
        }
      }
      yield
      for (let n = 0; n < 26; n++) {
        const x = rnd() * period
        const r = 4 + rnd() * 9
        disk(air.body, x, floor(x) + 2, r, r * 0.6)
        d(air.rim, x - r * 0.6, floor(x) + 2 - r * 0.6, r * 0.9)
      }
      yield
      for (let x = 0; x < period; x++) {
        const y = R(floor(x))
        d(air.shade, x, y, 1, down - y)
        d(air.body, x, y, 1, 7 + 3 * S(x * 0.13) + rnd() * 5)
        d(air.rim, x, y)
        if (rnd() < 0.12) d(air.rim, x, y - 1, 1 + rnd() * 2)
      }
      yield
      // Where the ground is cut open its beds show, fainter the deeper they lie.
      for (let n = 1; n * 34 < down; n++) {
        const line = rolling(
          period,
          [
            [3 + n, 5],
            [11, 3],
          ],
          seed + n * 3,
        )
        for (let x = 0; x < period; x++) {
          if (S(x * 0.031 + n * 2.1) + 0.5 * S(x * 0.11 + n) < -0.1) continue
          const y = R(n * 34 + line(x))
          d(air.body, x, y, 1, 5 - n + 3 * S(x * 0.09))
          if (n < 3 && rnd() < 0.6) d(air.rim, x, y)
        }
        for (let k = 0; k < 9; k++) {
          const r = 3 + rnd() * 6
          disk(air.body, rnd() * period, n * 34 + 8 + rnd() * 16, r, r * 0.5)
        }
      }
    },
  }
}

/**
 * A wall of rock that fills the whole layer, up and down without end: beds that jut out, cracks, a few
 * ledges with something growing on them. For whatever lives in holes, or as the calm back of a shaft.
 */
export function rockface({ air = airs.deep.mid, bed = 26, seed = 0 } = {}) {
  const high = 640
  const beds = Math.round(high / bed)
  return {
    period,
    seed,
    endless: true,
    up: high,
    down: 0,
    over: null,
    under: null,
    ground: () => 0,
    *paint({ d, rnd }) {
      d(air.body, 0, -high, period, high)
      for (let n = 0; n < beds; n++) {
        const line = rolling(
          period,
          [
            [2, 6],
            [5, 4],
            [23, 1.2],
          ],
          seed + n,
        )
        const y = -high + (n * high) / beds
        const deep = 3 + rnd() * 7
        // A bed is a row of blocks; now and then one is missing or stands out.
        for (let x = 0; x < period;) {
          const w = 18 + rnd() * 60
          const out = rnd()
          for (let u = x; u < Math.min(period, x + w - 2); u++) {
            const v = R(y + line(u))
            if (v < -high || v > -14) continue
            const close = Math.min(1, ((u - x) / w) * 6, ((x + w - u) / w) * 6)
            if (out < 0.24) d(air.back, u, v, 1, close * (7 + 2 * S(u * 0.31) + rnd() * 2))
            if (out > 0.86)
              d(air.shade, u, v + 6 * (1 - close), 1, bed - 5 * (1 - close) - 4 + rnd() * 3)
            else d(air.shade, u, v - 1, 1, deep * (0.6 + 0.4 * S((u - x) * 0.2)))
            if (out < 0.62 && rnd() < 0.85) d(air.rim, u, v + (out < 0.24 ? 0 : 1))
          }
          if (rnd() < 0.5)
            for (let k = 0; k < bed; k++) d(air.shade, x + w + 2 * S(k * 0.4), y + line(x) + k)
          x += w
        }
        yield
      }
      for (let n = 0; n < 40; n++) {
        const x = rnd() * period
        const y = -high + 30 + rnd() * (high - 80)
        for (let k = 0; k < 4 + rnd() * 16; k++)
          d(k % 4 ? air.shade : air.mist, x + S(k * 0.5), y + k, k % 4 ? 1 : 2)
      }
    },
  }
}

/**
 * Roots as thick as houses, coming down through the dark and winding into the
 * floor. `many` is how many, `thin` how many hair roots hang between them.
 */
export function roots({
  air = airs.moss.mid,
  many = 5,
  thin = 26,
  high = 330,
  down = 130,
  seed = 0,
} = {}) {
  const floor = rolling(
    period,
    [
      [3, 8],
      [7, 4],
      [19, 2],
    ],
    seed + 4,
  )

  function root(b, x, r) {
    const { rnd } = b
    const way = rnd() < 0.5 ? -1 : 1
    const path = []
    const turns = 2 + rnd()
    const reach = way * (30 + rnd() * 50)
    const foot = floor(x + reach) + 8
    for (let n = 0; n <= 22; n++) {
      const u = n / 22
      const sway = S(u * Math.PI * turns) * (22 + r) * way
      path.push([
        x + sway + reach * u * u,
        -high - 10 + (foot + high + 10) * u,
        r * (1 - 0.62 * u) + 7 * u ** 7,
      ])
    }
    limb(b, air.shade, path, 0)
    limb(b, air.body, path, -r * 0.16, -r * 0.13)
    // Bark runs along a root, lit on the side of the light, broken where it bends.
    for (const [side, color, gap] of [
      [-0.78, air.rim, 0.3],
      [-0.28, air.shade, 0.35],
      [0.12, air.shade, 0.5],
    ]) {
      for (let n = 1; n < path.length; n++) {
        const [x0, y0, r0] = path[n - 1]
        const [x1, y1, r1] = path[n]
        if (rnd() < gap) continue
        b.line(color, x0 + r0 * side, y0, x1 + r1 * side, y1, side < -0.5 ? 2 : 1)
      }
    }
    // Two lesser roots leave it and end in the air or on the floor.
    for (const at of [0.34, 0.58]) {
      const [a, y, w] = path[R(at * 22)]
      const side = rnd() < 0.5 ? -1 : 1
      const long = 46 + rnd() * 60
      const small = []
      for (let n = 0; n <= 10; n++) {
        const u = n / 10
        small.push([
          a + side * (w * 0.5 + long * 0.7 * u),
          y + long * u * u + 10 * S(u * 7),
          w * 0.36 * (1 - u) + 0.7,
        ])
      }
      limb(b, air.shade, small)
      limb(b, air.body, small, -1, -1)
      hair(b, small.at(-1)[0], small.at(-1)[1], 14 + rnd() * 26)
    }
  }

  function hair({ d, rnd }, x, y, long) {
    const bow = rnd() * 6
    for (let j = 0; j < long; j++) {
      const u = x + 2 * S(j * 0.13 + bow)
      d(air.body, u, y + j, j < long * 0.5 ? 2 : 1)
      if (j % 9 === 5) d(air.rim, u + (j % 2 ? 1 : -2), y + j, 2)
    }
  }

  return {
    period,
    seed,
    up: high,
    down,
    over: null,
    under: air.shade,
    ground: floor,
    *paint(b) {
      const { d, rnd } = b
      for (let n = 0; n < thin; n++) hair(b, rnd() * period, -high, 40 + rnd() ** 2 * 190)
      yield
      for (let n = 0; n < many; n++) root(b, ((n + 0.2 + rnd() * 0.6) * period) / many, 15 + rnd() * 20)
      yield
      for (let x = 0; x < period; x++) {
        const y = R(floor(x))
        d(air.shade, x, y, 1, down - y)
        d(air.body, x, y, 1, 5 + 3 * S(x * 0.17) + rnd() * 4)
        if (rnd() < 0.85) d(air.rim, x, y)
        if (rnd() < 0.05) d(air.rim, x, y - 3, 1, 3)
      }
    },
  }
}

/**
 * Banks of fog. They are thin enough to see through and drift on their own:
 * put `drift: 5` on the layer. `high` is how far they reach above the floor.
 */
export function fog({ color = '#7f9cc4', high = 90, down = 160, thick = 0.16, seed = 0 } = {}) {
  const alpha = (part) =>
    R(255 * thick * part)
      .toString(16)
      .padStart(2, '0')
  const tops = [1, 0.62, 0.3].map((part, i) => ({
    part,
    line: rolling(
      period,
      [
        [2 + i, 14],
        [5 + i, 9],
        [13 + 2 * i, 3],
      ],
      seed + i * 5,
    ),
  }))
  return {
    period,
    seed,
    up: high + 30,
    down,
    over: null,
    under: null,
    ground: () => 0,
    *paint({ d }) {
      for (const { part, line } of tops)
        for (let x = 0; x < period; x += 2) {
          const y = R((-high * part + line(x)) / 2) * 2
          d(color + alpha(0.5), x, y, 2, down - y)
          // Its upper edge frays into short flat wisps.
          if (S(x * 0.07 + part * 9) > 0.2) d(color + alpha(0.35), x, y - 4, 2, 2)
        }
    },
  }
}
