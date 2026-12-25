import { size } from '../../kit/tiles.js'

// Leaves of a garden whose ground is overhead. They drop out of a hole in the ceiling, think better of it, and
// fall up again. So there is something up there, and it is on the other side.
const R = Math.round
const tones = [
  ['#93405a', '#e0706a'],
  ['#b34a5f', '#ffb29a'],
  ['#5a2a4b', '#93405a'],
]
const [many, takes] = [7, 6.5]

const kind = {
  layer: 5,
  paint(it, b, w, t) {
    for (let n = 0; n < many; n++) {
      const u = w.reduced ? 0.12 + 0.76 * ((n * 0.37) % 1) : (t / takes + n * 0.382) % 1
      // Slowest where it turns round.
      const deep = 1 - Math.abs(2 * u - 1) ** 2.2
      const y = it.y - it.h + it.h * deep * (0.72 + 0.28 * ((n * 0.61) % 1))
      const lane = ((n * 0.43) % 1) - 0.5
      const x = it.x + lane * (it.w - 12) + 5 * Math.sin(u * 19 + n)
      const flat = w.reduced ? n % 3 : Math.floor((u * 23 + n) % 3)
      const [dark, light] = tones[n % 3]
      if (flat === 0) {
        b.d(dark, R(x) - 2, R(y), 5, 2)
        b.d(light, R(x) - 2, R(y), 4, 1)
      } else if (flat === 1) {
        b.d(dark, R(x) - 1, R(y) - 1, 3, 3)
        b.d(light, R(x) - 1, R(y) - 1, 2, 2)
      } else {
        b.d(dark, R(x), R(y) - 2, 2, 5)
        b.d(light, R(x), R(y) - 2, 1, 4)
      }
    }
  },
}

/** Out of the hole from column `from` to `to`; they come from row `top` and get as far as `bottom`. */
export const leaves = ({ land, from, to, top, bottom, ...more }) => ({
  id: 'leaves',
  kind,
  x: land.at[0] + ((from + to + 1) / 2) * size,
  y: land.at[1] + bottom * size,
  w: (to + 1 - from) * size,
  h: (bottom - top) * size,
  ...more,
})
