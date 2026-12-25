import { airs } from '../tones.js'
import { hull, rolling, trailing } from '../marks.js'

// Skies, woods, water and hills: what lies behind open country.
const R = Math.round
const S = Math.sin
const period = 1280

const bank = (salt, waves) => rolling(period, waves, salt)

/**
 * A row of hills with a treeline. `high` is how far they swell, `trees` how dense the wood on them is,
 * from 0 to 1, `peaks` makes them mountains with a lit side.
 */
export function hills({
  air = airs.dusk.far,
  high = 24,
  trees = 0.6,
  peaks = 0,
  down = 260,
  seed = 0,
} = {}) {
  const line = bank(seed, [
    [2, high * 0.55],
    [3, high * 0.3],
    [7, high * 0.16],
    [23, 1.5],
  ])
  return {
    period,
    seed,
    up: 90 + high + peaks * 170,
    down,
    over: null,
    under: air.shade,
    ground: line,
    *paint(b) {
      const { d, pine, rnd } = b
      for (let n = 0; n < peaks * 5; n++) {
        const x = ((n + 0.3 + rnd() * 0.5) * period) / (peaks * 5)
        const tall = 90 + rnd() * 90 * peaks
        const wide = tall * (1.1 + rnd() * 0.5)
        const ridge = [[x - wide, 40]]
        for (const u of [0.72, 0.44, 0.2]) ridge.push([x - wide * u, -tall * (1 - u) + rnd() * 12])
        const top = [x, -tall]
        const back = [0.24, 0.5, 0.8].map((u) => [x + wide * u, -tall * (1 - u) + rnd() * 14])
        hull(b, air.body, [...ridge, top, ...back, [x + wide, 40]])
        hull(b, air.shade, [
          top,
          ...back,
          [x + wide, 40],
          [x + wide * 0.2, 40],
          [x + 14, -tall * 0.5],
          [x - 6, -tall * 0.62],
        ])
        const lit = [...ridge, top]
        for (let i = 1; i < lit.length; i++) b.line(air.rim, ...lit[i - 1], ...lit[i])
        hull(b, air.rim, [
          top,
          [x - wide * 0.13, -tall * 0.82],
          [x - wide * 0.05, -tall * 0.72],
          [x - 4, -tall * 0.8],
        ])
      }
      yield
      for (let x = 0; x < period; x += 7) {
        // Trees keep together in woods and leave the crests bare.
        const dense = trees * (0.6 + 0.8 * S(x * 0.0147 + seed) + 0.4 * S(x * 0.049))
        if (rnd() < dense)
          pine(x, line(x) + 3, 14 + rnd() * 30 * Math.min(1, dense + 0.4), air.body, air.rim)
      }
      yield
      for (let x = 0; x < period; x++) {
        const y = R(line(x))
        d(air.body, x, y, 1, down - y)
        if (rnd() < 0.8) d(air.rim, x, y)
        const fold = R(line(x * 2 + 90) * 0.7 + 34)
        d(air.shade, x, y + fold, 1, down - y - fold)
      }
    },
  }
}

/**
 * The inside of a great wood: trunks that leave the top of the picture, brush and ferns at their feet.
 * `trunks` is how many, `girth` how thick they are.
 */
export function woods({
  air = airs.moss.mid,
  trunks = 11,
  girth = 15,
  high = 330,
  down = 200,
  seed = 0,
} = {}) {
  const floor = bank(seed + 2, [
    [2, 9],
    [5, 5],
    [11, 2],
  ])
  function trunk({ d, line, rnd }, x, r) {
    const foot = floor(x) + 6
    const lean = (rnd() - 0.5) * 34
    const at = (y) => x + (lean * (foot - y)) / high + 3 * S(y * 0.02 + x)
    for (let y = -high; y < foot; y++) {
      const up = foot - y
      const w = r * (0.62 + 0.3 * Math.min(1, up / high)) + r * 1.1 * Math.exp(-up / 11) + S(y * 0.3 + x)
      const u = at(y)
      d(air.shade, u - w, y, 2 * w)
      d(air.body, u - w, y, 1.3 * w)
      if (rnd() < 0.8) d(air.rim, u - w, y, up % 47 < 3 ? 4 : 1)
      if (rnd() < 0.18) d(air.shade, u - w * 0.5 + rnd() * w * 0.6, y, 1, 5 + rnd() * 12)
    }
    // Stumps of lower branches, and one living bough.
    for (let n = 0; n < 3; n++) {
      const y = -60 - rnd() * (high - 110)
      const side = rnd() < 0.5 ? -1 : 1
      const long = 10 + rnd() * 34
      const from = at(y) + side * r * 0.6
      line(air.shade, from, y, from + side * long, y - long * 0.4, 3)
      line(air.rim, from, y - 1, from + side * long, y - long * 0.4 - 1)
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
      const { d, disk, line, rnd } = b
      // The crowns close high up; light finds a few gaps in them.
      for (let n = 0; n < 46; n++) {
        const x = rnd() * period
        const r = 24 + rnd() * 34
        disk(air.body, x, -high + 4 + rnd() * 34, r, r * 0.52)
      }
      yield
      for (let n = 0; n < trunks; n++) {
        trunk(b, ((n + 0.15 + rnd() * 0.7) * period) / trunks, girth * (0.55 + rnd() * 0.75))
        yield
      }
      yield
      for (let n = 0; n < 40; n++) {
        const x = rnd() * period
        const r = 9 + rnd() * 17
        const y = floor(x) + 3
        disk(air.body, x, y, r, r * 0.7)
        for (let i = 0; i < 6; i++)
          d(air.rim, x - r * 0.8 + rnd() * r, y - r * 0.6 + rnd() * r * 0.4, 1 + rnd() * 3)
      }
      yield
      for (let n = 0; n < 34; n++) {
        const x = rnd() * period
        const y = floor(x) + 2
        for (let i = -3; i <= 3; i++)
          line(i % 2 ? air.rim : air.shade, x, y, x + i * 4, y - 9 + Math.abs(i) * 1.4)
      }
      yield
      for (let x = 0; x < period; x++) {
        const y = R(floor(x))
        d(air.shade, x, y, 1, down - y)
        d(air.body, x, y, 1, 5 + 3 * S(x * 0.2) + rnd() * 5)
        if (rnd() < 0.7) d(air.rim, x, y)
      }
    },
  }
}

/**
 * Open water up to the horizon, with rocks standing in it. `y` of the layer is the height of the
 * horizon, `cliffs` is how many stacks of rock there are. The glints move.
 */
export function sea({ air = airs.deep.far, cliffs = 5, down = 260, glint = '#a9d3d8', seed = 0 } = {}) {
  const tones = [air.mist, air.back, air.body, air.shade]
  return {
    period,
    seed,
    up: 150,
    down,
    over: null,
    under: air.shade,
    ground: () => 0,
    *paint(b) {
      const { d, rnd, pine } = b
      for (const [i, color] of tones.entries()) {
        const y = [0, 12, 40, 96][i]
        d(color, 0, y, period, down - y)
        for (let x = 0; x < period && i; x += 5 + rnd() * 30)
          d(color, x, y - 1 - rnd() * 5, 6 + rnd() * 34)
      }
      d(air.rim, 0, 0, period)
      yield
      for (let n = 0; n < 150; n++) {
        const y = 3 + rnd() ** 2 * (down - 20)
        d(rnd() < 0.5 ? air.rim : air.mist, rnd() * period, y, 3 + rnd() * (6 + y * 0.2))
      }
      yield
      for (let n = 0; n < cliffs; n++) {
        const x = ((n + 0.2 + rnd() * 0.6) * period) / cliffs
        const tall = 34 + rnd() * 82
        const r = 11 + rnd() * 17
        const foot = 3 + rnd() * 9
        let out = 0
        for (let v = 0; v < tall; v++) {
          if (rnd() < 0.12) out = rnd() * 7 - 3
          const w =
            r * (0.5 + (0.5 * v) / tall + 0.14 * S(v * 0.09 + n)) + out + Math.max(0, v - tall + 9)
          const y = foot - tall + v
          d(air.shade, x - w, y, 2 * w)
          d(air.body, x - w, y, 1.2 * w)
          if (rnd() < 0.7) d(air.rim, x - w, y, v < 2 ? 2 * w : 1)
        }
        for (let i = 0; i < 3; i++)
          if (rnd() < 0.7)
            pine(x - r * 0.5 + i * 7, foot - tall + 1, 11 + rnd() * 16, air.shade, air.rim)
        for (let i = 0; i < 7; i++)
          d(air.rim, x - r * 1.6 + rnd() * r * 2.4, foot + rnd() * 5, 4 + rnd() * 9)
      }
    },
    live({ d }, s) {
      for (let n = 0; n < 26; n++) {
        const y = s.foot + 5 + n * 4 + (n % 3) * 2
        const u = ((n * 197 + s.t * (3 + (n % 4))) % (s.right - s.left + 60)) + s.left - 30
        const wide = 4 + n * 0.5 + 3 * S(s.t * 1.1 + n * 2)
        if (wide > 3) d(glint + (n % 3 ? '66' : 'aa'), u, y, wide)
      }
    },
  }
}

/** Clouds from above, bank behind bank, as far as one can see. Let the layer `drift`. */
export function clouds({ air = airs.high.far, many = 15, down = 260, seed = 0 } = {}) {
  return {
    period,
    seed,
    up: 90,
    down,
    over: null,
    under: air.shade,
    ground: () => -8,
    *paint({ d, disk, rnd }) {
      d(air.body, 0, 14, period, down)
      for (const [row, color] of [air.body, air.shade].entries())
        for (let n = 0; n < many; n++) {
          const x = ((n + rnd()) * period) / many
          const y = 16 + row * 44 + rnd() * 10
          const w = 50 + rnd() * 60
          const h = (26 + rnd() * 30) * (row ? 0.7 : 1)
          for (const [u, v, r] of [
            [-0.72, 0.1, 0.32],
            [-0.36, 0.42, 0.44],
            [0.12, 0.62, 0.56],
            [0.55, 0.28, 0.44],
          ]) {
            disk(air.rim, x + u * w, y - v * h, w * r, h * r)
            disk(row ? air.body : air.back, x + u * w - 1, y - v * h + 2, w * r, h * r)
            disk(color, x + u * w - 2, y - v * h + h * r * 0.6, w * r * 0.92, h * r * 0.74)
          }
          d(color, x - w, y + 4, 2 * w, 40)
          for (let i = 0; i < 4; i++)
            d(air.mist, x - w + rnd() * w * 1.4, y + 4 + rnd() * 24, 14 + rnd() * 36)
        }
      d(air.shade, 0, 96, period, down - 96)
    },
  }
}

/** Broken arcades and columns of a place nobody remembers, standing on a rolling floor. */
export function ruins({ air = airs.dusk.mid, many = 5, down = 190, seed = 0 } = {}) {
  const floor = bank(seed + 6, [
    [2, 7],
    [5, 4],
    [17, 1.5],
  ])
  function column({ d, rnd }, x, tall, whole) {
    const foot = R(floor(x)) + 4
    for (let v = 0; v < tall; v++) {
      const y = foot - tall + v
      const jag = whole ? 0 : Math.max(0, 6 - v) * (0.5 + 0.5 * S(v * 2 + x))
      d(air.body, x - 7 + jag, y, 14 - jag)
      d(air.shade, x + 2, y, 5)
      d(air.rim, x - 7 + jag, y)
      if (v % 23 === 22) d(air.shade, x - 7, y, 14)
      else if (rnd() < 0.1) d(air.shade, x - 5 + rnd() * 8, y, 1, 3)
    }
    d(air.body, x - 11, foot - 5, 22, 7)
    d(air.rim, x - 11, foot - 5, 13)
    if (!whole) return
    d(air.body, x - 11, foot - tall - 6, 22, 7)
    d(air.rim, x - 11, foot - tall - 6, 20)
  }
  // A wall with a round hole in it. A broken one ends in the air above its first column.
  function arch({ d, rnd }, x, span, tall, broken) {
    const spring = R(floor(x)) + 4 - tall
    const r = span / 2 - 5
    const top = spring - R(r * 0.82) - 17
    const end = broken ? -r * (0.1 + rnd() * 0.5) : span / 2
    for (let u = -span / 2 - 7; u < end + 7; u++) {
      const near = Math.max(0, u - end + 5)
      if (broken && near > 0 && rnd() < 0.2) continue
      const open = Math.abs(u) < r ? spring - R(Math.sqrt(r * r - u * u) * 0.82) : spring
      const cap = top + (broken ? near * near * 0.5 : 0)
      if (open <= cap) continue
      d(air.body, x + u, cap, 1, open - cap)
      d(air.shade, x + u, open - 4, 1, 4)
      d(air.rim, x + u, cap)
      if (R(u + 90) % 11 === 0) d(air.shade, x + u, cap + 7, 1, 6)
    }
    d(air.shade, x - span / 2, top + 6, end + span / 2, 1)
    if (!broken) for (let u = -span / 2; u < span / 2; u += 13) d(air.body, x + u, top - 5, 8, 6)
  }
  return {
    period,
    seed,
    up: 230,
    down,
    over: null,
    under: air.shade,
    ground: floor,
    *paint(b) {
      const { d, rnd } = b
      for (let n = 0; n < many; n++) {
        const x = ((n + 0.1 + rnd() * 0.3) * period) / many
        const tall = 74 + rnd() * 58
        const span = 58 + rnd() * 18
        const spans = 1 + R(rnd() * 1.6)
        for (let i = 0; i < spans; i++) {
          const broken = i === spans - 1 && rnd() < 0.7
          arch(b, x + span * (i + 0.5), span, tall, broken)
          column(b, x + span * i, tall, true)
          if (i < spans - 1) continue
          column(b, x + span * (i + 1), broken ? tall * (0.35 + rnd() * 0.3) : tall, !broken)
        }
        for (let i = 0; i < 3; i++)
          trailing(b, x + 8 + i * 5, floor(x) - tall - span * 0.41, 12 + rnd() * 30, air.shade, air.rim)
        for (let i = 0; i < 6; i++) {
          const u = x - 60 + rnd() * (span * spans + 90)
          const w = 6 + rnd() * 12
          d(air.body, u, floor(u) - 3, w, 8)
          d(air.rim, u, floor(u) - 3, w * 0.7)
        }
      }
      yield
      for (let x = 0; x < period; x++) {
        const y = R(floor(x))
        d(air.shade, x, y, 1, down - y)
        d(air.body, x, y, 1, 6 + 3 * S(x * 0.15) + rnd() * 4)
        if (rnd() < 0.75) d(air.rim, x, y, 1, 1)
        if (rnd() < 0.06) d(air.rim, x, y - 3, 1, 3)
      }
    },
  }
}

/** A long viaduct on tall piers. Its ground is the rail, for a train to run on. */
export function viaduct({ air = airs.dusk.mid, span = 80, tall = 240, seed = 0 } = {}) {
  return {
    period,
    seed,
    up: 14,
    down: tall,
    over: null,
    under: null,
    ground: () => 0,
    *paint(b) {
      const { d, rnd } = b
      const r = span / 2 - 7
      for (let x = 0; x < period; x += span) {
        for (let u = -r; u <= r; u++) {
          const rise = R(Math.sqrt(r * r - u * u) * 0.8)
          d(air.body, x + span / 2 + u, 6, 1, Math.max(4, 40 - rise))
          d(air.shade, x + span / 2 + u, 43 - rise, 1, 3)
        }
        for (let y = 6; y < tall; y++) {
          const w = 7 + y * 0.012 + (y % 60 > 56 ? 2 : 0)
          d(air.body, x - w, y, 2 * w)
          d(air.shade, x + w * 0.2, y, w * 0.8)
          if (rnd() < 0.7) d(air.rim, x - w, y)
          if (y % 9 === 0) d(air.shade, x - w + 2, y, w * 1.2)
        }
        d(air.shade, x - 9, 43, 18, 3)
      }
      d(air.body, 0, 2, period, 7)
      d(air.shade, 0, 8, period, 2)
      d(air.rim, 0, 2, period)
      d(air.shade, 0, 0, period)
      yield
      for (let x = 0; x < period; x += 8) {
        d(air.body, x, -9, 1, 11)
        d(air.shade, x + 3, 0, 3, 2)
      }
      d(air.body, 0, -9, period)
    },
  }
}
