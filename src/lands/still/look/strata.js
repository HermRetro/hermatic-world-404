import { drift, tint } from '../../kit/paint/raster.js'

// The rock here is dust that settled. It lies in thin even beds, every fifth one a little thicker, like the
// marks on a clock, and between them lies what sank in with it.
const R = Math.round
const bed = 13

/** Where the beds run, and which of them a pixel belongs to. */
const bent = (x, y) =>
  y + 7 * Math.sin(x * 0.0061) + 4 * Math.sin(x * 0.017 + 2) + 1.5 * Math.sin(x * 0.05)

export function strata(material, deep) {
  const [dark, even, line, long] = [deep, '#2f2944', '#3a3250', '#453a56'].map((one) => tint(one))
  return {
    ...material,
    tone(x, y, up, down, across) {
      const own = material.tone(x, y, up, down, across)
      if (own !== dark) return own
      const h = bent(x, y)
      const n = Math.floor(h / bed)
      const v = h - n * bed
      const fifth = n % 5 === 0
      // A bed peters out and begins again.
      if (v < (fifth ? 3 : 1) && drift(x * 0.013, n * 3.1, 41) > (fifth ? 0.3 : 0.46))
        return fifth ? long : line
      return n % 2 ? even : dark
    },
  }
}

const [shade, face, edge] = ['#241f38', '#4b3f58', '#5e4f62']

// Drawn round the middle of a square, as large as two of them at most.
const finds = [
  // The half of a dial, with its marks.
  ({ d }, x, y) => {
    for (let n = 0; n <= 12; n++) {
      const a = Math.PI + (n * Math.PI) / 12
      const [c, s] = [Math.cos(a), Math.sin(a)]
      const long = n % 3 ? 2 : 4
      for (let i = 0; i < long; i++) d(edge, x + R(c * (13 - i)), y + R(s * (13 - i)))
      d(face, x + R(c * 15), y + R(s * 15), 2, 1)
    }
    d(face, x - 1, y - 9, 1, 9)
  },
  // One hand of a clock.
  ({ d }, x, y) => {
    for (let i = 0; i < 18; i++)
      d(i > 13 ? edge : face, x - 9 + i, y + 4 - R(i * 0.42), 2, i > 13 ? 3 : 1)
    d(edge, x - 11, y + 3, 4, 4)
    d(shade, x - 10, y + 4, 2, 2)
  },
  // A spoon.
  ({ d }, x, y) => {
    d(face, x - 9, y, 14, 1)
    d(edge, x + 4, y - 2, 6, 5)
    d(shade, x + 5, y - 1, 3, 2)
  },
  // Dressed stones of some earlier tower.
  ({ d }, x, y) => {
    for (const [u, v, w] of [
      [-13, -5, 11],
      [-1, -5, 13],
      [-8, 3, 14],
    ]) {
      d(shade, x + u, y + v, w, 7)
      d(face, x + u, y + v, w - 1, 6)
      d(edge, x + u, y + v, w - 1, 1)
    }
  },
  // The number four, as clocks write it.
  ({ d }, x, y) => {
    for (const u of [-9, -4, 1, 6]) {
      d(face, x + u, y - 5, 2, 10)
      d(edge, x + u - 1, y - 6, 4, 1)
      d(edge, x + u - 1, y + 5, 4, 1)
    }
  },
  // A cup that did not break.
  ({ d }, x, y) => {
    d(face, x - 4, y - 3, 8, 6)
    d(edge, x - 4, y - 3, 8, 1)
    d(face, x + 4, y - 2, 3, 1)
    d(face, x + 6, y - 1, 1, 2)
    d(face, x + 4, y + 1, 2, 1)
    d(shade, x - 3, y + 3, 6, 1)
  },
]

const around = [-2, -1, 0, 1, 2]
/** The small things that sank into the dust. Far apart, and only where the rock is thick. */
export function buried() {
  function pass(b, s, k) {
    if (!(s.flags & k.solid) || s.stuff !== 1 || s.chance() > 0.012) return
    if (around.some((r) => around.some((c) => s.open(c, r)))) return
    finds[Math.floor(s.chance() * finds.length)](b, R(s.x), R(s.y + 8))
  }
  pass.along = 2
  pass.across = 2
  return pass
}
