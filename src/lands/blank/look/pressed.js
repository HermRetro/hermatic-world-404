// Between the leaves of a thick book lie flowers. These were laid here long ago, and forgotten: one finds
// them in the high slope behind, brown and flat, and a few blades of grass in the margin in front.
import { still } from '../../kit/paint/decor.js'

const old = { stem: '#33325c', leaf: '#2a2f58', light: '#474a78', bloom: '#4c2f4b', heart: '#8a5560' }

const fern = still(90, 76, ({ d, line }) => {
  for (let n = 0; n < 60; n++) {
    const u = n / 60
    const x = Math.round(8 + 70 * u)
    const y = Math.round(72 - 66 * u ** 0.8)
    d(old.light, x, y, 2, 1)
    if (n % 5 || n < 6) continue
    const long = Math.round(20 * (1 - u) ** 0.7) + 3
    line(old.leaf, x, y, x - long * 0.35, y - long, 3)
    line(old.leaf, x, y, x + long, y + long * 0.25, 3)
    line(old.stem, x, y, x - long * 0.35, y - long, 1)
    line(old.stem, x, y, x + long, y + long * 0.25, 1)
  }
})
// Laid down leaning, with its head to one side, as a flower falls when a book is shut on it.
const flower = (turn, long) =>
  still(110, 90, ({ line, disk, d }) => {
    const at = (u, v) => {
      const [x, y] = [u * Math.cos(turn) - v * Math.sin(turn), u * Math.sin(turn) + v * Math.cos(turn)]
      return [55 + x, 44 + y]
    }
    const stroke = (tone, u, v, U, V, wide) => line(tone, ...at(u, v), ...at(U, V), wide)
    stroke(old.light, 0, 0, 3, long * 0.5, 2)
    stroke(old.light, 3, long * 0.5, 0, long, 2)
    stroke(old.leaf, 3, long * 0.6, -13, long * 0.35, 5)
    stroke(old.leaf, 3, long * 0.5, 14, long * 0.3, 4)
    stroke(old.stem, 3, long * 0.6, -13, long * 0.35, 1)
    // Two of its petals have come off, the rest lie flat over each other.
    for (const n of [0, 1, 2, 4, 5]) {
      const a = (n / 7) * Math.PI * 2 - 2.6
      for (const far of [8, 13])
        disk(old.bloom, ...at(far * Math.cos(a), -6 + far * Math.sin(a)), far === 8 ? 5 : 6)
      stroke(
        '#6b4058',
        3 * Math.cos(a),
        -6 + 3 * Math.sin(a),
        16 * Math.cos(a),
        -6 + 16 * Math.sin(a),
        1,
      )
    }
    disk(old.heart, ...at(0, -6), 4)
    d('#a87866', ...at(0, -7), 2, 2)
    const [x, y] = at(-24, long * 0.7)
    disk(old.bloom, x, y, 5)
  })
const poppy = flower(0.7, 44)
const bent = flower(-1.15, 40)
const ginkgo = still(44, 46, ({ d, line }) => {
  for (let n = -20; n <= 20; n++) {
    const a = (n / 20) * 1.15 - Math.PI / 2
    const long = 26 - (Math.abs(n) < 2 ? 9 : 0) + (n % 5 === 0 ? 2 : 0)
    line(n % 4 ? old.leaf : old.light, 22, 32, 22 + long * Math.cos(a), 32 + long * Math.sin(a), 2)
  }
  line(old.light, 22, 32, 25, 45, 1)
  d(old.light, 25, 44, 2, 2)
})
const blades = still(40, 26, ({ line }) => {
  line('#b9b4b0', 6, 24, 24, 4, 1)
  line('#b9b4b0', 8, 25, 34, 12, 1)
  line('#b9b4b0', 5, 24, 10, 3, 1)
})

// The square its foot stands in, counted in the land.
/** @type {[(ctx: any, x: number, y: number) => void, number, number][]} */
const lying = [
  [poppy, 94, 48],
  [fern, 89, 52],
  [ginkgo, 96, 54],
  [bent, 82, 57],
  [ginkgo, 78, 58],
  [blades, 109, 58],
  [blades, 163, 58],
]

/** Paints what lies in the ground at this square. */
export function pressed(b, s, c, r) {
  for (const [draw, col, row] of lying) if (col === c && row === r) draw(b.ctx, s.x, s.y + 12)
}
