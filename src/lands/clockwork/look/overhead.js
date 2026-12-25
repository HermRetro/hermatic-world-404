import { drift, speck, tint } from '../../kit/paint/raster.js'

// Over the roofs of this land lies the old road, and its ground is of another colour. So that the two do not meet
// in a line of squares, the inside of ours takes on that colour towards the top and at its ends, unevenly.
const [left, top, size] = [6320, -316, 16]
const [ours, theirs] = ['#191420', '#11172f'].map((one) => tint(one))

// How far down it reaches, in columns and rows of the land.
const line = [
  [0, 28.4],
  [13, 28.4],
  [16, 25.6],
  [34, 25.6],
  [39, 24.6],
  [47, 24.6],
  [51, 21.8],
  [76, 21.8],
  [82, 16],
  [91, 12],
  [100, 9],
  [110, 6.6],
  [122, 5.6],
  [128, -3],
]
function reach(col) {
  for (let n = 1; n < line.length; n++) {
    const [[a, from], [b, to]] = [line[n - 1], line[n]]
    if (col < b) return from + ((to - from) * Math.max(0, col - a)) / (b - a)
  }
  return -Infinity
}

export function overhead(ground) {
  return {
    ...ground,
    tone(x, y, up, down, across) {
      const own = ground.tone(x, y, up, down, across)
      if (own !== ours) return own
      const [col, row] = [(x - left) / size, (y - top) / size]
      // Where the land ends at the side and below, others go on as well.
      const under = Math.min(row - reach(col), 100 - row, col, 240 - col)
      if (under > 1.2) return own
      return under + 2.4 * drift(x * 0.05, y * 0.08, 53) + 0.4 * speck(x, y, 54) < 1.2 ? theirs : own
    },
  }
}
