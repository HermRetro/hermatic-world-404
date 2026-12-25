import { rolling } from '../../kit/behind/marks.js'
import { thing } from './things.js'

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

/**
 * A row of heaps. `things` is what sticks out of them from left to right, as `[name, how large, how far it
 * lies over]`, null is a gap. After `long` pixels it begins again.
 */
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
  const inks = [tones.body, tones.shade, tones.rim]
  const spots = things.flatMap((one, n) => {
    if (!one) return []
    const [name, large, turn = 0] = one
    const x = R(((n + 0.5) * period) / things.length + 26 * S(n * 5 + seed))
    const size = R(tall * large)
    // What lies over is sunk deeper, or a corner of it would hang in the air.
    const deep = 0.36 - 0.12 * Math.abs(S(turn * 2 * Math.PI))
    return [{ name, x, y: R(line(x) - size * deep), size, turn }]
  })
  return {
    period,
    /** Where the large things in it stand, for whoever has something to do with one of them. */
    spots,
    seed,
    up: high + tall * 1.6 + 40,
    down,
    over: null,
    under: tones.shade,
    ground: line,
    *paint(b) {
      for (const { name, ...spot } of spots) {
        thing(b, name, { ...spot, tones: inks })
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

// Pieces of a sea that stand about on the ground of the cellar: from the left, width, height.
const blocks = [
  [60, 104, 74],
  [222, 78, 196],
  [410, 156, 104],
  [596, 66, 60],
  [742, 104, 138],
  [1090, 112, 176],
]
const round = 1240

/** Other cubes of sea, a long way off, as sharp at their edges as the near one. `cubes` says where they are. */
export function seas({ tones: { ground, rim, water, deep, skin } }) {
  const line = rolling(
    round,
    [
      [2, 6],
      [5, 4],
    ],
    2,
  )
  const cubes = blocks.map(([x, wide, high]) => ({ x, wide, high, foot: R(line(x + wide / 2)) + 5 }))
  return {
    period: round,
    cubes,
    up: 230,
    down: 260,
    over: null,
    under: ground,
    ground: line,
    *paint(b) {
      for (const { x, wide, high, foot } of cubes) {
        b.d(water, x, foot - high, wide, high)
        b.d(deep, x, foot - R(high * 0.55), wide, R(high * 0.55))
        for (let u = 0; u < wide; u += 4)
          if ((u / 4) % 3) b.d(water, x + u, foot - R(high * 0.55), 2, 2 + ((u * 5) % 7))
        b.d(skin, x, foot - high, wide, 1)
        b.d(skin, x, foot - high, 1, high)
        b.d(skin, x + wide - 1, foot - high, 1, high)
        yield
      }
      for (let x = 0; x < round; x++) {
        const y = R(line(x))
        b.d(ground, x, y, 1, 260 - y)
        b.d(rim, x, y)
      }
    },
  }
}
