import { size } from '../../kit/tiles.js'

// Chains that hold something up, from the face of one square to the top of another. They hang in pairs, each
// link seen in turn from its broad and from its narrow side.
const tones = ['#141a36', '#8f4d63', '#ed965b']
const link = 7

function chain(b, [x0, y0], [x1, y1]) {
  const long = Math.hypot(x1 - x0, y1 - y0)
  const count = Math.round(long / link)
  // A plate and a hook at both ends.
  for (const [x, y] of [
    [x0, y0],
    [x1, y1 - 3],
  ]) {
    b.d(tones[0], x - 6, y, 13, 3)
    b.d(tones[1], x - 5, y, 11, 2)
  }
  b.line(tones[0], x0, y0, x1, y1, 3)
  for (let n = 0; n < count; n++) {
    const x = Math.round(x0 + ((x1 - x0) * (n + 0.5)) / count)
    const y = Math.round(y0 + ((y1 - y0) * n) / count)
    if (n % 2) b.d(tones[1], x, y, 1, link)
    else {
      b.d(tones[1], x - 1, y, 3, link - 1)
      b.d(tones[0], x, y + 2, 1, link - 4)
      b.d(tones[2], x - 1, y, 1, link - 3)
    }
  }
}

const kind = {
  layer: -2,
  always: true,
  paint(it, b) {
    for (const [from, to] of it.ways) chain(b, from, to)
  },
}

/** Each way goes from the face of the square `from` to the top of the square below `to`. */
export function chains({ land, ways, ...more }) {
  const x = (col) => land.at[0] + (col + 0.5) * size
  const y = (row) => land.at[1] + (row + 1) * size
  const spots = ways.map(([from, to]) => [
    [x(from[0]), y(from[1])],
    [x(to[0]), y(to[1])],
  ])
  const all = (n) => spots.flatMap((way) => way.map((spot) => spot[n]))
  const [left, right] = [Math.min(...all(0)), Math.max(...all(0))]
  const [top, bottom] = [Math.min(...all(1)), Math.max(...all(1))]
  return {
    kind,
    x: (left + right) / 2,
    y: bottom,
    w: right - left + 16,
    h: bottom - top,
    ways: spots,
    ...more,
  }
}
