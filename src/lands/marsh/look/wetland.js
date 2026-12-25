import { limb, rolling } from '../../kit/behind/marks.js'

const R = Math.round
const period = 1280

// A dead tree: a trunk that leans, and arms that end without leaves.
function bare(b, x, foot, tall, air) {
  const lean = (b.rnd() - 0.5) * tall * 0.3
  const at = (part) => [x + lean * part * part, foot - tall * part]
  const stroke = (color, grow, dx) => {
    limb(
      b,
      color,
      [
        [x, foot + 6, tall * 0.055],
        [...at(0.5), tall * 0.032],
        [...at(1), 0.8],
      ],
      grow,
      dx,
    )
    for (const [part, side, long] of arms) {
      const [u, v] = at(part)
      const end = [u + side * long, v - long * 0.7, 0.6]
      limb(b, color, [[u, v, tall * 0.018], [u + side * long * 0.6, v - long * 0.2, 1.1], end], grow, dx)
    }
  }
  const arms = [0.45, 0.6, 0.72, 0.86].map((part, n) => [
    part,
    (n % 2 ? 1 : -1) * (b.rnd() < 0.8 ? 1 : -1),
    tall * (0.14 + b.rnd() * 0.18),
  ])
  stroke(air.rim, 0, -1)
  stroke(air.body, 0, 0)
}

/**
 * Low wet country: flats with standing water between them, reeds on every edge and a few dead trees.
 * `reeds` is how dense they stand from 0 to 1, `tall` how high, `trees` how many in one round.
 */
export function wetland({ air, seed = 0, reeds = 0.5, tall = 26, trees = 4, height = 110, down = 240 }) {
  const line = rolling(
    period,
    [
      [2, 5],
      [5, 4],
      [11, 2],
    ],
    seed,
  )
  return {
    period,
    seed,
    up: height + 60,
    down,
    over: null,
    under: air.shade,
    ground: line,
    *paint(b) {
      const { d, rnd } = b
      for (let n = 0; n < trees; n++) {
        const x = ((n + 0.2 + rnd() * 0.6) * period) / trees
        bare(b, x, line(x), height * (0.55 + rnd() * 0.45), air)
      }
      yield
      for (let x = 0; x < period; x++) {
        const y = R(line(x))
        d(air.body, x, y, 1, down - y)
        if (rnd() < 0.7) d(air.rim, x, y)
        d(air.shade, x, y + 26 + R(line(x * 3 + 40)), 1, down)
      }
      // Water lies in the hollows and has kept some of the sky.
      for (let n = 0; n < 26; n++) {
        const x = rnd() * period
        const y = line(x) + 7 + rnd() * 40
        const long = 30 + rnd() * 90
        d(air.mist, x, y, long, 2)
        d(air.rim, x + long * 0.2, y, long * 0.4, 1)
      }
      yield
      for (let x = 0; x < period; x += 2) {
        const thick = reeds * (0.55 + 0.6 * Math.sin(x * 0.0196 + seed) + 0.4 * Math.sin(x * 0.0687))
        if (rnd() > thick) continue
        const high = tall * (0.4 + 0.6 * rnd())
        const bend = (rnd() - 0.35) * 9
        const tone = rnd() < 0.18 ? air.rim : air.body
        for (let v = 0; v < high; v++) d(tone, x + bend * (v / high) ** 2, line(x) + 3 - v, 1, 1)
        if (rnd() < 0.2) d(air.body, x + bend - 1, line(x) - high - 1, 3, 6)
      }
    },
  }
}
