import { rolling } from '../../kit/behind/marks.js'
import { speck } from '../../kit/paint/raster.js'
import { mountains } from './peaks.js'
import { nightAt, night as bottom } from '../waters.js'

// The distance is upside down as well: hills and woods come down from the top of the picture, and the only
// level line is a water far below everything, with the last light of an evening over it.
const R = Math.round
const period = 1280

const air = [
  '#2f7f97',
  '#2d7490',
  '#2a6886',
  '#275b7a',
  '#244d6e',
  '#223f62',
  '#1f3357',
  '#1c294c',
  '#1c2347',
]
const glow = ['#33294f', '#52335a', '#7b4460', '#a3565c', '#c57351']
const below = ['#1b2446', '#17203f', '#131a38', '#0f1530', '#0c1129']

/** Air and a horizon whose height is the layer's `y`. */
export function night() {
  const line = rolling(period, [
    [1, 9],
    [3, 5],
    [7, 2],
  ])
  const [up, down] = [600, 300]
  return {
    period,
    up,
    down,
    over: air[0],
    under: below.at(-1),
    ground: () => 0,
    *paint({ d }) {
      d(air[0], 0, -up, period, up)
      const band = (tone, y, n) => {
        for (let x = 0; x < period; x += 2) {
          const v = R(y + line(x + n * 230))
          d(tone, x, v, 2, -v)
          for (let j = 0; j < 4; j++)
            if ((x / 2 + j) % (j < 2 ? 2 : 4) === 0) d(tone, x, v - 2 - j * 3, 2, 1)
        }
      }
      for (const [n, tone] of air.slice(1).entries()) {
        band(tone, -440 + n * 52, n)
        yield
      }
      for (const [n, tone] of glow.entries()) band(tone, [-46, -31, -19, -10, -4][n], n * 0.2)
      yield
      for (const [n, tone] of below.entries()) d(tone, 0, [0, 9, 26, 56, 100][n], period, down)
      yield* mountains({ d }, up)
      for (let n = 0; n < 150; n++) {
        const y = 1 + R(speck(n, 5) ** 2 * 120)
        d(
          y < 9 ? '#c57351' : y < 30 ? '#4f3a5c' : '#22305c',
          R(speck(n, 6) * period),
          y,
          4 + speck(n, 7) * 16,
          1,
        )
      }
    },
  }
}

/** A row of hills that hangs, with its wood. The layer's `y` is where its lowest hills end. */
export function hanging({ tones, high, tall, seed = 0, long }) {
  const [body, shade, rim] = tones
  const line = rolling(
    long,
    [
      [2, high * 0.5],
      [5, high * 0.3],
      [11, high * 0.14],
    ],
    seed,
  )
  const up = 700
  return {
    period: long,
    seed,
    up,
    down: high + tall + 60,
    over: body,
    under: null,
    ground: line,
    *paint({ d }) {
      for (let x = 0; x < long; x++) {
        const y = R(line(x))
        d(body, x, -up, 1, up + y)
        d(shade, x, -up, 1, up + y - 26 - R(line(x * 2 + 90) * 0.4))
        d(rim, x, y - 1, 1, 1)
      }
      yield
      const many = R(long / 34)
      for (let n = 0; n < many; n++) {
        const x = R(((n + speck(n, seed, 1) * 0.9) * long) / many)
        const y = R(line(x)) - 2
        const size = tall * (0.45 + 0.6 * speck(n, seed, 2))
        for (let j = 0; j < size; j++) {
          const u = j / size
          const tier = (j % (size / 5)) / (size / 5)
          const half = R(size * 0.17 * (1 - u) * (1.15 - 0.6 * tier) + (u < 0.12 ? -size : 0))
          d(body, x - Math.max(0, half), y + j, 2 * Math.max(0, half) + 1, 1)
          if (half > 1 && tier > 0.1 && tier < 0.5) d(rim, x + half, y + j, 1, 1)
        }
        if (n % 8 === 0) yield
      }
    },
  }
}

/**
 * With the tide up the water stands before the evening. The rock it goes round is ragged, and through every notch in
 * it one would see the sunset under water: so the distance has the colour of the water there as well.
 */
export function risen(b, s) {
  const land = s.w.lands.get('underside')
  const { level } = land?.things.find((one) => one.name === 'night') ?? {}
  const low = land.top + bottom.top * 16
  if (level === undefined || level > low) return
  for (let y = R(level) + 1; y < low + 3; y += 4)
    b.d(nightAt(y - level), s.left, y - s.dy, s.right - s.left, 4)
}
