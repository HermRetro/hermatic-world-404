import { drift, tint } from '../../kit/paint/raster.js'
import { left, top } from '../place.js'

// Deep in the rock lie things from a much larger house: a book as long as a barge, a key, a needle with its
// thread. They lie at the same places on both sides, and nobody has ever dug one out.
// A shape answers for a pixel, seen from its middle, which of five tones it has there, or -1 beside it.
const abs = Math.abs

/** A book, shut, lying on its side with its spine to the left. */
const book = (wide, high) => (x, y) => {
  const [u, v] = [x + wide / 2, y + high / 2]
  if (u < 0 || u >= wide || v < 0 || v >= high) return -1
  // The spine is round.
  const round = 9 * (1 - Math.sqrt(Math.max(0, 1 - ((v - high / 2) / (high / 2)) ** 2)))
  if (u < round) return -1
  if (v < 2 || v >= high - 2 || u < round + 2) return 3
  if (v < 9 || v >= high - 9 || u < 26) {
    if (u < 26 && (abs(v - high * 0.3) < 3 || abs(v - high * 0.7) < 3)) return 4
    return v > high - 5 || u > 23 ? 0 : 2
  }
  if (u > wide - 7) return -1
  // Its leaves, a little swollen by the damp.
  const leaf = v + 2.5 * Math.sin(u * 0.02 + 1) + 2 * drift(u * 0.02, v * 0.3, 3)
  if (v < 12) return 0
  return leaf % 7 < 1 ? 0 : leaf % 7 > 5.4 && drift(u * 0.03, Math.floor(leaf / 7), 5) > 0.45 ? 3 : 1
}

const key = (long) => (x, y) => {
  const u = x + long / 2
  const ring = Math.hypot(u - 34, y)
  if (ring < 34) return ring < 17 ? -1 : ring < 19 || ring > 31 ? 3 : 2
  if (u < 34 || u > long) return -1
  if (abs(y) < 7) return y < -4 ? 3 : y > 4 ? 0 : 2
  if (abs(y) < 11 && abs(u - 78) < 5) return y < 0 ? 3 : 1
  const bit = long - u
  if (y >= 7 && y < 38 && ((bit > 8 && bit < 24) || (bit > 32 && bit < 50 && y < 28)))
    return bit === 23 || y > 34 ? 0 : 2
  return -1
}

const spectacles = (r) => (x, y) => {
  for (const side of [-1, 1]) {
    const far = Math.hypot(x - side * (r + 9), y)
    if (far < r)
      return far > r - 3 ? 3 : far > r - 6 ? 2 : abs(x - side * (r + 9) + y * 0.7 + 12) < 3 ? 1 : -1
  }
  if (abs(x) < 10 && abs(y + 6 - x * x * 0.05) < 3) return 3
  if (x > 2 * r + 8 && x < 2 * r + 90 && abs(y + 8 - (x > 2 * r + 70 ? (x - 2 * r - 70) * 0.8 : 0)) < 3)
    return 2
  return -1
}

const pencil = (long) => (x, y) => {
  const u = x + long / 2
  if (abs(y) > 12 || u < 0 || u > long) return -1
  const tip = long - u
  if (tip < 34) return abs(y) > tip * 0.36 ? -1 : tip < 9 ? 0 : tip > 30 + 3 * Math.sin(y) ? 2 : 3
  if (u < 22) return u < 15 ? 2 : (u | 0) % 3 ? 3 : 0
  return y < -10 ? 3 : abs(y + 4) < 1 || abs(y - 5) < 1 ? 0 : y > 6 ? 1 : 2
}

/** A needle, and the thread that is still in it. */
const needle = (long) => (x, y) => {
  const u = x + long / 2
  if (u >= 0 && u <= long) {
    const half = u < 26 ? 5 : 4 * Math.min(1, (long - u) / 60) + 0.6
    if (abs(y) <= half) return u > 7 && u < 21 && abs(y) < 2.5 ? -1 : y < -half + 1.6 ? 3 : 2
  }
  const v = -u
  const sag = 13 * Math.sin(v * 0.035) * Math.min(1, v / 40)
  return v > -14 && v < 190 && abs(y - sag) < 1.3 ? 4 : -1
}

/** Where the paper is torn somebody has sewn it, with the same thread and the same stitch as everything here. */
const mend = (long) => (x, y) => {
  if (abs(x) > long / 2) return -1
  const v = y - 5 * Math.sin(x * 0.045) - 3 * Math.sin(x * 0.11 + 1)
  const u = (((x + long / 2) % 20) + 20) % 20
  if (abs(v) < 4.5 && abs(abs(u - 10) - abs(v)) < 0.8) return 4
  // The tear itself, closed again: a dark slit with a raised edge.
  return abs(v) < 1.2 ? 0 : v < 0 && v > -2.6 ? 2 : -1
}

// `[shape, column, row, how far it leans, half its width, half its height]`
/** @type {[(x: number, y: number) => number, number, number, number, number, number][]} */
const lying = [
  [needle(220), 29, 2.2, 0.02, 300, 24],
  [book(330, 104), 131, 13.4, -0.09, 190, 90],
  [spectacles(44), 150.5, 13, 0.16, 210, 90],
  [key(190), 193.5, 12.6, 1.36, 60, 115],
  [pencil(210), 188.5, 43, 0.3, 120, 60],
  [book(230, 72), 129, 44.4, 0.07, 130, 55],
  [spectacles(30), 108, 43.4, -0.1, 160, 50],
  [mend(170), 141, 7.4, 0.1, 95, 26],
  [mend(130), 125, 21.6, -0.5, 70, 50],
  [mend(120), 194, 40.9, 0.05, 70, 20],
  [mend(130), 141, 41.6, -0.05, 75, 22],
]
const things = lying.map(([shape, col, row, lean, wide, high]) => ({
  shape,
  x: left + col * 16,
  y: top + row * 16,
  cos: Math.cos(lean),
  sin: Math.sin(lean),
  wide,
  high,
}))

const near = (one, x, y) => abs(x - one.x) < one.wide && abs(y - one.y) < one.high

/** Whether something large lies here, so that nothing small is painted over it. */
export const taken = (x, y) => things.some((one) => near(one, x, y))

const cover = 15

/** Rock with those things in it. `tones` from the dark of a gap to the thread. */
export function sunken(rock, tones) {
  const five = tones.map((one) => tint(one))
  return {
    ...rock,
    tone(x, y, up, down, across) {
      if (up > cover && down > cover && across > cover)
        for (const one of things) {
          if (!near(one, x, y)) continue
          const [u, v] = [x - one.x, y - one.y]
          const n = one.shape(u * one.cos + v * one.sin, v * one.cos - u * one.sin)
          if (n >= 0) return five[n]
        }
      return rock.tone(x, y, up, down, across)
    },
  }
}
