import { rolling } from '../../kit/behind/marks.js'

// Hills that are somebody under a blanket. Nobody says so. The long ridge behind the hall is one of them, and it
// has another outline once he has turned over; and far off in the bedchamber there is a second.
const R = Math.round
const S = Math.sin
const period = 2560

const ease = (u) => (1 - Math.cos(u * Math.PI)) / 2
/** A line through some points, level at each of them. */
const through = (points) => (x) => {
  const n = points.findIndex(([u]) => u > x)
  if (n < 1) return points.at(n < 0 ? -1 : 0)[1]
  const [[a, ya], [b, yb]] = [points[n - 1], points[n]]
  return ya + (yb - ya) * ease((x - a) / (b - a))
}

// Brow, nose, lips and chin; then what a breath lifts most, the knees and the toes.
const onBack = through([[0, 12], [1330, 16], [1480, 30], [1530, 58], [1575, 72], [1604, 64], [1626, 92], [1642, 66], [1656, 72], [1668, 64], [1690, 76], [1716, 46], [1800, 74], [1930, 112], [2080, 70], [2210, 88], [2300, 52], [2380, 42], [2412, 86], [2436, 80], [2452, 30], [2560, 12]]) // prettier-ignore
// A shoulder, a hollow, a hip, and long nothing where the face was.
const onSide = through([[0, 12], [1420, 16], [1560, 46], [1640, 52], [1700, 40], [1790, 122], [1860, 138], [1990, 74], [2130, 104], [2190, 108], [2330, 56], [2450, 30], [2560, 12]]) // prettier-ignore

function ridgeOf(line, air, seed, tall = 1) {
  const rough = rolling(period, [[7, 5], [17, 3], [41, 1.5]], seed) // prettier-ignore
  const top = (x) => -line(x) * tall - rough(x) * tall
  return {
    period,
    seed,
    up: 200,
    down: 420,
    under: air.shade,
    ground: top,
    *paint({ d, rnd }) {
      for (let x = 0; x < period; x++) {
        const y = R(top(x))
        d(air.mist, x, y - 2, 1, 3)
        d(air.body, x, y, 1, 420 - y)
        d(air.shade, x, y + 54 + 9 * S(x * 0.021) + 4 * S(x * 0.09), 1, 420)
        if (x % 5) d(air.rim, x, y)
      }
      yield
      // Fields, one might think. They are sewn on.
      for (let x = 0; x < period; x++) {
        const y = R(top(x))
        for (const deep of [22, 47, 78]) if (x % 7 < 4) d(air.rim, x, y + deep + 3 * S(x * 0.03 + deep))
        if (x % 92 < 1) for (let v = 4; v < 130; v += 7) d(air.rim, x + v * 0.12, y + v, 1, 4)
      }
      yield
      for (let n = 0; n < 90; n++) {
        const x = rnd() * period
        for (let k = 0; k < 4; k++) d(air.rim, x + k * 2, top(x + k * 2) - 2 - rnd() * 4, 1, 5)
      }
    },
  }
}
export const lying = (air) => ridgeOf(onBack, air, 3)
/** `tall` below 1 is somebody who lies farther off. */
export const turned = (air, tall = 1) => ridgeOf(onSide, air, 4, tall)

/** The posts of a bed that is much too large, a curtain between them, and what has grown on it since. */
export function bedstead(air) {
  const wide = 1280
  const [up, down] = [520, 220]
  // Here they stand where the wall is open and she looks past him.
  const posts = [1270, 1710]
  const half = (v) => {
    // Turned on a lathe: a ball, a waist, a ball.
    const t = v / 74
    return 15 + 7 * Math.abs(S(t * Math.PI)) + (v % 74 < 7 ? 6 : 0) - (v < 40 ? (40 - v) * 0.1 : 0)
  }
  const swag = (x) => {
    const u = (x - posts[0]) / (posts[1] - posts[0])
    return 104 * Math.abs(S(u * 2 * Math.PI)) ** 0.8
  }
  return {
    period: wide,
    up,
    down,
    under: air.shade,
    ground: () => 0,
    *paint(b) {
      const { d, rnd, disk } = b
      for (let x = posts[0]; x < posts[1]; x++) {
        const long = swag(x)
        const y = -up + 90
        // It comes down to where one can see it from his chest.
        const low = up - 300 + long
        const fold = S(x * 0.16) + S(x * 0.05 + 1)
        d(air.body, x, y, 1, low)
        d(fold > 0.7 ? air.rim : fold < -0.8 ? air.shade : air.body, x, y + 8, 1, low - 12)
        // Fringes, as long as she is.
        d(x % 6 < 3 ? air.rim : air.shade, x, y + low, 1, 9 + (x % 6))
      }
      yield
      d(air.shade, posts[0] - 40, -up + 70, posts[1] - posts[0] + 80, 30)
      d(air.rim, posts[0] - 40, -up + 70, posts[1] - posts[0] + 80, 2)
      for (const x of posts) {
        for (let v = 0; v < up + down - 40; v++) {
          const r = half(v)
          d(air.body, x - r, -up + 40 + v, 2 * r)
          d(air.shade, x + r * 0.2, -up + 40 + v, r * 0.8)
          d(air.rim, x - r, -up + 40 + v, 2)
        }
        disk(air.body, x, -up + 34, 24, 24)
        disk(air.rim, x - 8, -up + 26, 7, 7)
        yield
        // Roots have found it and gone up.
        for (let v = 0; v < up + down - 120; v++) {
          const u = x + 24 * S(v * 0.034)
          if (Math.cos(v * 0.034) < -0.15) continue
          d(air.shade, u - 4, down - v, 9)
          d(air.rim, u - 3, down - v, 2)
          if (v % 23 < 2) for (let k = 0; k < 9; k++) d(air.shade, u + k, down - v - k * 0.7, 2, 2)
        }
        yield
      }
      // The board at the foot of it, with a heart sawn out that a house would go through.
      const [from, to] = posts
      for (let x = from; x < to; x++) {
        const y = -14 - 26 * S(((x - from) / (to - from)) * Math.PI)
        d(air.body, x, y, 1, down - y)
        d(air.rim, x, y, 1, 3)
        d(air.shade, x, y + 16, 1, 4)
        if (x % 47 === 0) d(air.shade, x, y + 20, 2, down)
        if (rnd() < 0.2) d(air.rim, x, y - 3 - rnd() * 6, 1, 6)
      }
      const [x, y] = [(from + to) / 2, -6]
      for (let v = 0; v < 38; v++) {
        const r = v < 12 ? 20 + v * 0.8 : (38 - v) * 1.15
        d(air.back, x - r, y + v, 2 * r)
      }
      for (const u of [-14, 14]) disk(air.back, x + u, y + 1, 14, 12)
    },
  }
}
