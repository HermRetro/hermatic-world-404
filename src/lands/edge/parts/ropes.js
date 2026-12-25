import { ink } from '../../../art/brush.js'

// Rope from post to post, with a loop round every stone that hangs in it. The stones themselves are ground.
const R = Math.round
const tone = { dark: '#7c5a68', face: '#a67a78', light: '#ead0b4' }
// The rope runs at the height of her shoulder, so the stones hang like steps in a railing.
const over = 30

/** One strand between two places that sags by so many pixels in the middle. */
export function strand({ d }, [x0, y0], [x1, y1], sag, thick = 2) {
  const long = Math.max(1, Math.abs(x1 - x0))
  for (let n = 0; n <= long; n++) {
    const u = n / long
    const x = R(x0 + (x1 - x0) * u)
    const y = R(y0 + (y1 - y0) * u + 4 * sag * u * (1 - u))
    d(tone.dark, x, y, 1, thick + 1)
    if (thick > 1) d(tone.face, x, y, 1, thick - 1)
    if (x % 5 === 0) d(tone.light, x, y)
  }
}

function peg({ d }, x, y) {
  d(ink, x - 3, y - 36, 7, 38)
  d(tone.face, x - 2, y - 35, 5, 36)
  d(tone.light, x - 2, y - 35, 2, 36)
  d(tone.dark, x + 2, y - 35, 1, 36)
  d(ink, x - 4, y - 31, 9, 5)
  d(tone.light, x - 3, y - 30, 7, 1)
  d(tone.face, x - 3, y - 29, 7, 2)
}

function loop(b, { x, y, w }) {
  const { d } = b
  for (const side of [-1, 1]) {
    const u = x + side * (w / 2 - 3)
    d(tone.dark, u - 1, y - over, 3, over + 18)
    d(tone.face, u - 1, y - over, 2, over + 17)
    for (let v = y - over + 4; v < y + 14; v += 6) d(tone.light, u - 1, v)
    d(ink, u - 2, y - over - 2, 5, 5)
    d(tone.light, u - 1, y - over - 1, 3, 1)
  }
  d(tone.dark, x - w / 2 + 2, y + 16, w - 4, 3)
  d(tone.face, x - w / 2 + 2, y + 16, w - 4, 1)
}

/** What hangs in a rope, and the corners it runs over from one end to the other, all in pixels. */
function laid(it, w) {
  const { left, top } = it.land
  const spot = ([col, row]) => [left + col * 16, top + row * 16]
  const stones = it.stones(w, it.land).map(([col, row, wide]) => ({
    x: left + (col + wide / 2) * 16,
    y: top + row * 16,
    w: wide * 16,
  }))
  const ends = [it.from, it.to].map(spot)
  const corners = [
    [ends[0][0], ends[0][1] - over],
    ...stones.flatMap((s) => [
      [s.x - s.w / 2 + 3, s.y - over],
      [s.x + s.w / 2 - 3, s.y - over],
    ]),
    [ends[1][0], ends[1][1] - over],
  ]
  return { ends, stones, corners }
}
const sagging = (n, long) => (n % 2 ? long * (long > 80 ? 0.12 : 0.1) : 2)

/** How high a rope runs at some place between its ends, for somebody who walks on it. */
export function ropeAt(it, w, x) {
  const { corners } = laid(it, w)
  const n = corners.findIndex(([u], k) => k > 0 && u >= x)
  if (n < 0) return corners.at(-1)[1]
  const [[x0, y0], [x1, y1]] = [corners[n - 1], corners[n]]
  const long = Math.max(1, x1 - x0)
  const u = Math.max(0, (x - x0) / long)
  return R(y0 + (y1 - y0) * u + 4 * sagging(n, long) * u * (1 - u))
}

const kind = {
  layer: -3,
  paint(it, b, w) {
    const { ends, stones, corners: line } = laid(it, w)
    for (let n = 1; n < line.length; n++)
      strand(b, line[n - 1], line[n], sagging(n, line[n][0] - line[n - 1][0]))
    for (const stone of stones) loop(b, stone)
    for (const [x, y] of ends) peg(b, x, y)
  },
}

/**
 * A rope `from` one square `to` another, the ground where it is tied, with `stones(w, land)`, a list of
 * `[column, row, wide]` from left to right, hanging in it.
 */
export function rope({ at: [x, y], from, to, stones, ...more }) {
  const middle = (from[0] + to[0]) / 2
  return {
    kind,
    era: 'now',
    free: true,
    x: x + middle * 16,
    y: y + Math.max(from[1], to[1]) * 16,
    w: (to[0] - from[0]) * 16,
    h: 160,
    from,
    to,
    stones,
    ...more,
  }
}
