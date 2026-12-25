import { drift } from '../../kit/paint/raster.js'
import { at, wide } from './size.js'
import { evening } from './skies.js'

export { at, from, tall, wide } from './size.js'

// What all pieces of the country have in common: a glow over the hills, three ranges, a verge beside the
// rails and, under them, the painted bank. The far hills leave a piece at one of six heights, bare or wooded,
// and only where two such edges are the same is there no step in the line.
/** Left and right edge of every piece: `[height, wooded]`. */
export const edges = {
  g: [
    [2, 0],
    [1, 0],
  ],
  o: [
    [1, 0],
    [1, 1],
  ],
  m: [
    [1, 1],
    [2, 1],
  ],
  h: [
    [2, 1],
    [3, 0],
  ],
  c: [
    [3, 0],
    [3, 1],
  ],
  s: [
    [3, 1],
    [4, 0],
  ],
  p: [
    [4, 0],
    [4, 1],
  ],
  w: [
    [4, 1],
    [6, 1],
  ],
  t: [
    [6, 1],
    [6, 0],
  ],
  a: [
    [6, 0],
    [5, 0],
  ],
  r: [
    [5, 0],
    [5, 1],
  ],
  f: [
    [5, 1],
    [2, 0],
  ],
}

const mix = (a, b, u) => {
  const part = (hex, n) => parseInt(hex.slice(1 + 2 * n, 3 + 2 * n), 16)
  return (
    '#' +
    [0, 1, 2]
      .map((n) =>
        Math.round(part(a, n) * (1 - u) + part(b, n) * u)
          .toString(16)
          .padStart(2, '0'),
      )
      .join('')
  )
}

/** The colours of a piece, out of the colour of its evening. */
export const tones = ([glow, high], seed) => ({
  seed,
  glow,
  high,
  dusk: mix('#1c2048', high, 0.45),
  far: mix('#252c55', glow, 0.3),
  rim: mix('#3a3a66', glow, 0.75),
  range: mix('#262a58', glow, 0.24),
  slope: mix('#30346a', glow, 0.42),
  edge: mix('#4a4a7a', glow, 0.85),
  middle: mix('#1f2549', glow, 0.17),
  lit: mix('#3a3a66', glow, 0.4),
  near: mix('#161c3a', glow, 0.08),
  wool: mix('#3f4274', glow, 0.62),
  fleece: mix('#8f8ab0', glow, 0.55),
  grass: mix('#3a3a66', glow, 0.55),
  dark: '#11172f',
})

// Zero at both edges of a piece, so that a line arrives there exactly where it has to.
const held = (x) => Math.min(1, x / 70, (wide - 1 - x) / 70)
const between = (x, a, b) => a + (b - a) * (x / (wide - 1)) ** 1.0

/** The height of the far hills at `x`. */
export function skyline(letter, x) {
  const [[a], [b]] = edges[letter]
  const n = letter.charCodeAt(0)
  const bumps = 26 * (drift(x * 0.011, n, 3) - 0.35) + 9 * (drift(x * 0.037, n, 4) - 0.5)
  return Math.round(at(30) - 10 * (between(x, a, b) - 1) - held(x) * bumps)
}

/** The height of the nearer hills, the ones with fields on them, in the piece that was painted with this seed. */
export const fields = (seed, x) =>
  Math.round(at(30.6) - held(x) * 24 * (drift(x * 0.014, seed, 11) - 0.3))

/**
 * The mountains behind the hills, seen over the roofs. They leave a piece as high as the hills do, only that
 * their steps are larger: whoever hangs the hills right has hung the mountains right as well.
 */
export function mountains(letter, x) {
  const [[a], [b]] = edges[letter]
  const n = letter.charCodeAt(0)
  const peak = (stretch, seed) => 1 - 2 * Math.abs(drift(x * stretch, n, seed) - 0.5)
  const high = 74 * peak(0.011, 21) ** 1.4 + 14 * peak(0.045, 22) - 30
  return Math.round(at(21.5) - 15 * (between(x, a, b) - 1) - held(x) * high)
}

function range({ d }, letter, c) {
  for (let x = 0; x < wide; x++) {
    const y = mountains(letter, x)
    d(c.range, x, y, 1, at(34) - y)
    // The evening lies on whatever slope falls to the left.
    const lit = mountains(letter, Math.min(wide - 1, x + 3)) < y
    const deep = 5 + Math.round(26 * drift(x * 0.09, c.seed, 23))
    if (lit) d(c.slope, x, y, 1, deep)
    d(c.edge, x, y, 1, lit ? 2 : 1)
  }
}

function haze({ d, ctx }, letter, c) {
  // Soft sheets of light, each a little higher and thinner than the one before.
  const before = ctx.globalAlpha
  for (const [n, [row, power]] of [
    [3.6, 0.12],
    [5.6, 0.15],
    [8, 0.18],
    [11.5, 0.17],
    [15, 0.18],
    [18.5, 0.22],
    [21.5, 0.24],
    [25, 0.28],
  ].entries()) {
    ctx.globalAlpha = power
    for (let x = 0; x < wide; x += 2) {
      const y = at(row) + Math.round(14 * (drift(x * 0.012 + n * 9, letter.charCodeAt(0), 6) - 0.5)) * 2
      d(n < 4 ? c.high : c.glow, x, y, 2, at(33) - y)
    }
  }
  ctx.globalAlpha = before
}

// Between the mountains and the hills lies what is left of the light.
function mist({ d, ctx }, letter, c) {
  const before = ctx.globalAlpha
  ctx.globalAlpha = 0.16
  for (const row of [23, 25, 27])
    for (let x = 0; x < wide; x += 2) {
      const y = at(row) + Math.round(10 * (drift(x * 0.02 + row, letter.charCodeAt(0), 7) - 0.5)) * 2
      d(c.glow, x, y, 2, at(33) - y)
    }
  ctx.globalAlpha = before
}

/** A round tree far away. */
export function bush(b, x, y, r, dark, light) {
  b.disk(dark, x, y - r, r)
  if (light) b.d(light, x - r + 1, y - 2 * r + 1, r, 1)
}

export function base(b, letter, c, { level = 32.6, spruce = false } = {}) {
  const { d } = b
  haze(b, letter, c)
  evening(b, letter, c)
  range(b, letter, c)
  mist(b, letter, c)
  const [[, a], [, z]] = edges[letter]
  for (let x = 0; x < wide; x++) {
    const y = skyline(letter, x)
    d(c.far, x, y, 1, at(34) - y)
    d(c.rim, x, y, 1, 2)
    // Woods begin and end well inside a piece.
    const woods = Math.max(a ? 1 - x / 250 : 0, z ? 1 - (wide - x) / 250 : 0)
    if (woods > 0.05 && x % 5 === 0) {
      const h = 7 + Math.round(9 * drift(x * 0.21, letter.charCodeAt(0), 8))
      if (woods < 0.4 && drift(x * 0.09, 5, 9) < 0.5) continue
      if (spruce || x % 3)
        for (let j = 0; j < h; j++) d(c.far, x - (j >> 2), y - h + j, 1 + 2 * (j >> 2), 1)
      else bush(b, x, y + 1, 4, c.far)
      d(c.rim, x, y - h, 1, 2)
    }
  }
  // Nearer hills, with fields on them.
  for (let x = 0; x < wide; x++) {
    const y = fields(c.seed, x)
    d(c.middle, x, y, 1, at(35) - y)
    d(c.lit, x, y, 1, 1)
    if ((x + Math.round(y * 1.7)) % 9 === 0) d(c.lit, x, y + 6, 1, 3)
  }
  verge(b, c, level)
  bank(b, c)
}

/** The strip between the hills and the rails, and what is always in the shade of the train. */
function verge({ d, rnd }, c, level) {
  for (let x = 0; x < wide; x++) {
    const y = Math.round(at(level) - held(x) * 9 * (drift(x * 0.03, c.seed, 14) - 0.4))
    d(c.near, x, y, 1, at(38) - y)
    d(c.grass, x, y, 1, 1)
    if (rnd() < 0.3) d(c.grass, x, y - 1 - Math.floor(rnd() * 3), 1, 3)
  }
  d('#0e1229', 0, at(35.4), wide, at(40) - at(35.4))
}

// The bank is painted canvas too: rock and grass that end in rags, with nothing below.
function bank({ d }, c) {
  for (let x = 0; x < wide; x++) {
    const deep = 60 + Math.round(48 * drift(x * 0.02, c.seed, 17) + 16 * drift(x * 0.13, c.seed, 18))
    const y = at(39.9)
    d(c.near, x, y, 1, deep)
    d(c.grass, x, y, 1, 2 + Math.floor(drift(x * 0.4, 2, 19) * 5))
    for (let v = 10; v < deep - 4; v++)
      if (drift(x * 0.07, (y + v) * 0.16, c.seed) > 0.63) d(c.middle, x, y + v, 1, 1)
    d(c.dark, x, y + deep - 5, 1, 5)
  }
}

/** The seam at both ends: a lath, and the string that holds one piece to the next. */
export function seam({ d }) {
  for (const x of [0, wide - 2]) {
    d('#21162a', x, at(12), 2, at(47) - at(12))
    for (let y = at(13); y < at(47); y += 22) d('#e8c99a', x, y, 2, 3)
  }
}
