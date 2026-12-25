import { backing } from '../../kit/paint/matter.js'
import { drift, tint } from '../../kit/paint/raster.js'

const top = -316
const mod = (a, n) => ((a % n) + n) % n

// The paper on the wall of the room under the hill: stripes the colour of tea, a small shell in every other.
const parlour = () => {
  const [seam, plain, stripe, mark, dado, rail] = [
    '#2b1c33',
    '#3c2539',
    '#472c3d',
    '#6b3f43',
    '#33203a',
    '#8a5f68',
  ].map((one) => tint(one))
  const shell = ['.###.', '#...#', '#.#.#', '#.##.', '.#...']
  return (x, y, gap) => {
    if (gap < 3) return seam
    const v = y - top - 25 * 16
    if (v > 14 && v < 17) return rail
    if (v >= 17) return mod(x, 12) === 0 ? seam : dado
    const n = Math.floor(x / 16)
    if (mod(n, 2)) return plain
    const [i, j] = [mod(x, 16) - 5, mod(y + mod(n, 4) * 8, 32) - 9]
    return shell[j]?.[i] === '#' ? mark : stripe
  }
}

// Something alive, very large and very near, in folds that lean the way it is going.
const flank = () => {
  const tones = ['#1f1a38', '#2b2140', '#38294a', '#463452', '#553f5b'].map((one) => tint(one))
  return (x, y, gap) => {
    const fold =
      0.5 + 0.5 * Math.sin((x + 0.7 * y) * (Math.PI / 40) + 1.4 * drift(x * 0.0125, y * 0.03, 5))
    const level = fold * 2.6 + Math.min(1.6, gap / 22) + drift(x * 0.05, y * 0.12, 6) * 0.8 - 0.6
    return tones[Math.max(0, Math.min(4, Math.floor(level)))]
  }
}

const [paper, folds] = [parlour(), flank()]

/** Behind the room under the hill there is wallpaper, behind everything lower the one who carries it. */
export const walls = {
  tone: (x, y, gap) => (y < top + 29 * 16 ? paper(x, y, gap) : folds(x, y, gap)),
}

const boards = backing({ tones: ['#1f1b36', '#251f3e', '#2d2547', '#362b4f'], reach: 20, grain: 0.4 })
const [gap, edge] = ['#17152d', '#4a3a5a'].map((one) => tint(one))
/** Upright boards, for whatever has a roof. */
export const planks = {
  tone(x, y, near) {
    const u = mod(x, 10)
    return u === 0 ? gap : u === 1 ? edge : boards.tone(x, y, near)
  },
}
