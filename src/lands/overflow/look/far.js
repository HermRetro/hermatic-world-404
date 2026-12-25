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
  return {
    period,
    seed,
    up: high + tall * 1.6 + 40,
    down,
    over: null,
    under: tones.shade,
    ground: line,
    *paint(b) {
      for (const [n, one] of things.entries()) {
        if (!one) continue
        const [name, large, turn = 0] = one
        const x = R(((n + 0.5) * period) / things.length + 26 * S(n * 5 + seed))
        const size = R(tall * large)
        // What lies over is sunk deeper, or a corner of it would hang in the air.
        const deep = 0.36 - 0.12 * Math.abs(S(turn * 2 * Math.PI))
        thing(b, name, { x, y: R(line(x) - size * deep), size, turn, tones: inks })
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

/**
 * Small things on their way down, for as long as anybody can think. Give the layer a `rise`. They are
 * far apart: one is meant to notice them one at a time.
 */
export function falling({ things, tones, long: period = 1280, high = 960 }) {
  return {
    period,
    endless: true,
    up: high,
    down: 0,
    over: null,
    under: null,
    ground: () => 0,
    paint(b) {
      for (const [n, [name, size, turn]] of things.entries()) {
        const x = (n * period * 0.382 + 90) % period
        const y = -60 - ((n + 0.3) * (high - 120)) / things.length
        thing(b, name, { x, y, size, turn, tones: tones[n % tones.length] })
      }
    },
  }
}
