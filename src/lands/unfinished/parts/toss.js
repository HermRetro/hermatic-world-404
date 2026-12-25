// How somebody has tried to reach a ring that hangs too high: a small pot on the floor, a dotted way up, and three
// crosses where it went past.
const [thin, dots] = ['#a9cdf0', '#6fa4d8']
const R = Math.round

const kind = {
  layer: -3,
  paint(it, { d, line }) {
    const [x, y] = [R(it.x), R(it.y)]
    for (const [u, v, U, V] of [
      [-5, -1, 5, -1],
      [-5, -1, -5, -7],
      [5, -1, 5, -7],
      [-5, -7, -2, -7],
      [5, -7, 2, -7],
      [-2, -7, -2, -10],
      [2, -7, 2, -10],
      [-2, -10, 2, -10],
    ])
      line(thin, x + u, y + v, x + U, y + V, 1)
    for (let v = 16; v < it.high; v += 6) d(dots, x, y - v, 1, 3)
    for (const n of [-1, 1]) line(dots, x, y - it.high, x + 4 * n, y - it.high + 5, 1)
    for (const [u, v] of it.missed)
      for (const n of [-1, 1]) line(dots, x + u - 2, y - v - 2 * n, x + u + 2, y - v + 2 * n, 1)
  },
}

/** `high` how far up the way goes, `missed` where the crosses are, in pixels from its foot. */
export const toss = (options) => ({ kind, w: 12, h: 12, free: true, ...options })
