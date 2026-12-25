// What the compasses have gone round before, because it kept still: a snail, a bird on its nest, a flower.
const pale = '#6fa4d8'
const R = Math.round

const things = {
  snail: [
    [
      [-11, -1],
      [9, -1],
      [12, -7],
    ],
    [
      [-6, -2],
      [-8, -7],
      [-4, -11],
      [1, -9],
      [2, -4],
      [-2, -3],
      [-4, -6],
      [-1, -7],
    ],
  ],
  bird: [
    [
      [-13, -1],
      [-10, 0],
      [9, 0],
      [13, -2],
    ],
    [
      [-10, -2],
      [-13, -8],
      [-6, -6],
      [2, -9],
      [4, -14],
      [8, -14],
      [13, -11],
      [8, -10],
      [8, -2],
    ],
  ],
  flower: [
    [
      [0, 0],
      [0, -14],
    ],
    [
      [0, -5],
      [5, -9],
    ],
    [
      [0, -14],
      [-4, -18],
      [0, -21],
      [4, -18],
      [0, -14],
    ],
  ],
}

const kind = {
  layer: -4,
  paint(it, { d, line }) {
    const [x, y, r] = [R(it.x), R(it.y), it.r]
    for (const lines of things[it.what])
      for (let n = 1; n < lines.length; n++) {
        const [[a, c], [u, v]] = [lines[n - 1], lines[n]]
        line(pale, x + a, y + c, x + u, y + v, 1)
      }
    for (let n = 0; n < 6 * r; n++) {
      const a = (n / (3 * r)) * Math.PI
      if (n % 9 < 7) d(pale, x + R(r * Math.cos(a)), y - r + R(r * Math.sin(a)), 1, 1)
    }
    // The hole where the point stood.
    d('#dfeeff', x - 1, y - r - 1, 3, 3)
    d('#0e1530', x, y - r)
  },
}

/** `what` snail, bird or flower, `r` how large the circle round it is, in pixels. */
export const circled = (what, r) => ({ kind, what, r, w: 2 * r, h: 2 * r })
