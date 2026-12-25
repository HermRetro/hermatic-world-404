import { speck, drift } from '../../kit/paint/raster.js'

// What there is to see from the hill, as it really is: clouds, ranges, woods. Both pictures of it are made
// from this one, the few dots of `far.js` and the painted evening that shows where a lamp burns, `clear.js`.

/** @typedef {{ name: string, size: number, seed: number, waves: number[][], wood?: any, stands?: any[],
 *   knolls?: { x: number, half: number, high: number }[] }} Range */

/** The line of a range at `x`, counted from its foot. */
export function lineOf({ waves, seed, knolls = [] }, x) {
  let sum = 0
  for (const { x: at, half, high } of knolls)
    if (Math.abs(x - at) < half) sum -= (high * (1 + Math.cos(((x - at) / half) * Math.PI))) / 2
  for (let n = 0; n < waves.length; n++)
    sum += waves[n][1] * Math.sin((x / waves[n][0]) * 2 * Math.PI + seed + n * 2)
  return sum
}

/** Where the foot of something so wide is, so that no corner of it hangs in the air. */
export const footOf = (range, x, wide) =>
  Math.max(lineOf(range, x - wide / 2), lineOf(range, x), lineOf(range, x + wide / 2))

/**
 * The tree in the nth place of a range, or null. Woods stand together, and between them the hill is bare.
 * `every` is from one place to the next, `low` and `high` how tall they grow, `pines` how many are pines.
 */
export function treeAt(range, n) {
  const { wood, seed } = range
  if (!wood || speck(n, seed, 3) > wood.share * 2.2 * (drift(n * 0.13, seed, 7) - 0.12)) return null
  const high = wood.low + (wood.high - wood.low) * speck(n, seed, 4)
  const pine = speck(n >> 3, seed, 8) < wood.pines
  const x = Math.round((n + 0.2 + 0.6 * speck(n, seed, 5)) * wood.every)
  return { x, high, pine, half: high * (pine ? 0.27 : 0.36), salt: n }
}

/** How high the wood reaches over the ground at `x`. */
export function crownOf(range, x) {
  if (!range.wood) return 0
  const n = Math.floor(x / range.wood.every)
  let top = 0
  for (let i = n - 2; i <= n + 2; i++) {
    const tree = treeAt(range, i)
    if (!tree) continue
    const u = Math.abs(x - tree.x) / tree.half
    if (u < 1) top = Math.max(top, tree.high * (tree.pine ? 1 - u : 0.64 + 0.36 * Math.sqrt(1 - u * u)))
  }
  return top
}

/** @type {Record<string, Range>} */
export const ranges = {
  far: {
    name: 'far',
    size: 32,
    seed: 2,
    waves: [
      [900, 52],
      [380, 26],
      [170, 9],
    ],
    wood: { every: 9, low: 7, high: 15, share: 0.6, pines: 0.8 },
    // The first tree of the canopy, a day's walk to the east.
    stands: [{ what: 'crown', x: -858 }],
  },
  mid: {
    name: 'mid',
    size: 32,
    seed: 7,
    waves: [
      [760, 44],
      [310, 20],
    ],
    // The mill stands on a hill of its own, just where the large frame on the path is looked through.
    // The far hill, on which somebody stands, is before the jetty, and one more looks over the glass.
    knolls: [
      { x: -2125, half: 170, high: 100 },
      { x: -1770, half: 200, high: 60 },
      { x: -2395, half: 120, high: 70 },
    ],
    wood: { every: 21, low: 26, high: 52, share: 0.5, pines: 0.35 },
    stands: [
      { what: 'lamp', x: -2600 },
      { what: 'mill', x: -2125 },
      { what: 'house', x: -1880 },
    ],
  },
  near: {
    name: 'near',
    size: 16,
    seed: 4,
    waves: [
      [620, 34],
      [240, 13],
      [90, 4],
    ],
    wood: { every: 34, low: 40, high: 84, share: 0.42, pines: 0.6 },
    stands: [
      { what: 'lamp', x: -4560 },
      { what: 'house', x: -3270 },
      { what: 'sheep', x: -3440 },
      // Down in the mist there are roofs. In the west it is a village, in the east one house by itself.
      { what: 'roof', x: -4800, deep: 92 },
      { what: 'church', x: -4712, deep: 126 },
      { what: 'roof', x: -4622, deep: 150 },
      { what: 'roof', x: -3010, deep: 116 },
    ],
  },
}

// Clouds, made of discs as [x, y, radius]. Nobody down there agrees on what they are.
const puffs = {
  sheep: [
    [58, 60, 30],
    [86, 48, 32],
    [118, 52, 34],
    [146, 62, 27],
    [100, 70, 28],
    [28, 46, 17],
    [16, 50, 10],
    [66, 94, 8],
    [66, 104, 7],
    [134, 94, 8],
    [134, 104, 7],
  ],
  kettle: [
    [80, 74, 34],
    [102, 74, 34],
    [92, 60, 34],
    [92, 24, 9],
    [140, 60, 11],
    [152, 48, 10],
    [162, 38, 9],
    [44, 52, 8],
    [34, 64, 8],
    [36, 78, 8],
    [46, 88, 8],
  ],
  whale: [
    [40, 62, 26],
    [70, 54, 32],
    [104, 58, 30],
    [134, 66, 20],
    [156, 62, 13],
    [172, 50, 11],
    [184, 38, 10],
    [186, 60, 9],
  ],
  loaf: [
    [30, 40, 18],
    [54, 34, 23],
    [84, 32, 26],
    [116, 36, 22],
    [142, 42, 16],
  ],
  crumb: [
    [18, 22, 13],
    [36, 18, 17],
    [58, 23, 13],
  ],
}
export const cloudWide = 208
export const cloudTall = 116
/** How far it is until the same clouds come again. */
export const round = 1500

/** The clouds in the sky: where they begin, how high over the horizon, how fast they go. */
export const clouds = [
  { puff: puffs.sheep, x: 80, up: 262, pace: 3.2 },
  { puff: puffs.crumb, x: 330, up: 320, pace: 4.4 },
  { puff: puffs.loaf, x: 420, up: 176, pace: 2.4 },
  { puff: puffs.kettle, x: 660, up: 286, pace: 3.2 },
  { puff: puffs.crumb, x: 900, up: 214, pace: 2.4 },
  { puff: puffs.whale, x: 1010, up: 246, pace: 3.2 },
  { puff: puffs.loaf, x: 1240, up: 330, pace: 4.4 },
]

/** Where a cloud is now, once for every time it is in sight: `each(left)`. */
export function drifting(cloud, t, from, to, each) {
  const at = cloud.x + cloud.pace * t
  for (let x = Math.floor((from - cloudWide - at) / round) * round + at; x < to; x += round)
    if (x + cloudWide > from) each(Math.round(x))
}

/** How deep a point is in a cloud, 0 outside. */
export function insideOf(puff, x, y) {
  let deep = 0
  for (const [u, v, r] of puff) {
    const far = Math.hypot(x - u, y - v)
    if (far < r) deep = Math.max(deep, r - far)
  }
  return deep
}

/** The sun, or the moon, at an hour, as a place in the layer of the sky over its foot. */
export function discAt(hour, night) {
  const day = Math.max(0, Math.min(1, night ? ((hour + 24 - 20.5) % 24) / 9.5 : (hour - 5.5) / 14.6))
  // It goes from right to left, as the hill lies with its lawn to the west.
  return {
    x: Math.round(-160 - 560 * day),
    y: -Math.round(58 + Math.sin(Math.PI * day) * 210),
    half: night ? 32 : 60,
  }
}
