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

/** Where the flank is thin enough to see what it carries: columns, rows and the size of the turns. */
export const windows = [
  [74, 33.3, 62],
  [109, 35, 84],
]

// Turn within turn, and something warm behind it.
const turns = () => {
  const tones = ['#41234b', '#6b3a4c', '#9f514b', '#c57351', '#d9925f', '#6b3a4c'].map((one) =>
    tint(one),
  )
  const [line, haze] = ['#2f1b3c', '#52304a'].map((one) => tint(one))
  const places = windows.map(([col, row, r]) => [(col % 80) * 16, top + row * 16, r])
  return (x, y) => {
    for (const [mx, my, r] of places) {
      const [u, v] = [(mod(x + 12240, 1280) - mx) * 0.86, y - my]
      const far = Math.hypot(u, v) + 5 * drift(x * 0.05, y * 0.05, 8)
      if (far > r + 9) continue
      if (far > r) return haze
      const turn = Math.log(far / 5 + 0.6) * 1.32 - Math.atan2(v, u) / (2 * Math.PI)
      const part = mod(turn, 1)
      if (part < 0.07) return line
      return tones[Math.floor(part * tones.length)]
    }
    return 0
  }
}

// Something alive, very large and very near, in folds that lean the way it is going.
const flank = () => {
  const shell = turns()
  const tones = ['#1f1a38', '#2b2140', '#38294a', '#463452', '#553f5b'].map((one) => tint(one))
  return (x, y, gap) => {
    const seen = shell(x, y)
    if (seen) return seen
    const fold =
      0.5 + 0.5 * Math.sin((x + 0.7 * y) * (Math.PI / 40) + 1.4 * drift(x * 0.0125, y * 0.03, 5))
    const level = fold * 2.6 + Math.min(1.6, gap / 22) + drift(x * 0.05, y * 0.12, 6) * 0.8 - 0.6
    return tones[Math.max(0, Math.min(4, Math.floor(level)))]
  }
}

// Stones laid without mortar, by somebody who wanted one dry place on the way.
const dry = () => {
  const [joint, ...faces] = ['#141a33', '#222b4d', '#28335a', '#1f2746'].map((one) => tint(one))
  return (x, y, gap) => {
    if (gap < 2) return joint
    const course = Math.floor(y / 7)
    const u = x + mod(course * 11, 26)
    if (mod(y, 7) === 0 || mod(u, 13 + mod(course, 3)) === 0) return joint
    return faces[mod(Math.floor(u / (13 + mod(course, 3))) * 5 + course, 3)]
  }
}

const [paper, folds, stones] = [parlour(), flank(), dry()]
const fold = (x) => mod(x + 12240, 1280) / 16
// Columns as the ring repeats them, every eighty. Just inside the round door it is still all stone.
const throat = (x, y) => y < top + 25 * 16 && fold(x) >= 46 && fold(x) < 48
// The living wall has begun to grow in round its edges.
const niche = (x, y) => {
  const col = fold(x + 40 * (drift(3, y * 0.05, 12) - 0.5) + 10 * (drift(5, y * 0.21, 13) - 0.5))
  return y >= top + 30 * 16 && col >= 7.6 && col < 13.4
}

/** Behind the room under the hill there is wallpaper, behind everything lower the one who carries it. */
export const walls = {
  tone(x, y, gap) {
    if (throat(x, y)) return stones(x, y, gap)
    if (y < top + 29 * 16) return paper(x, y, gap)
    return niche(x, y) ? stones(x, y, gap) : folds(x, y, gap)
  },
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
