import { speck } from '../../kit/paint/raster.js'

// A railway goes along under the far shore. Whoever built it stood on the hills there, which are over us, so its
// line lies upon tall trestles, and all of it hangs.
const [dark, body, rim] = ['#13233f', '#1f3a58', '#6c7f96']
const [long, high] = [1248, 330]
const apart = 104
// Where the hills begin that it stands on, over the line.
const hills = 190

/** The line itself lies at the layer's `y`; people walk on its lower side. */
export const rail = () => ({
  period: long,
  up: high,
  down: 8,
  over: null,
  under: null,
  ground: () => 0,
  *paint({ d, line }) {
    for (let x = apart / 2; x < long; x += apart) {
      const n = Math.floor(x / apart)
      const top = -hills - Math.round(speck(n, 2) * 30)
      // Two legs that lean together, and crosses between them.
      for (let y = top; y < -5; y++) {
        const half = 4 + Math.round(((-5 - y) / -top) * 9)
        for (const s of [-1, 1]) {
          d(dark, x + s * half - 1, y, 3, 1)
          if (s > 0) d(rim, x + half + 1, y, 1, 1)
        }
      }
      for (let y = top + 6; y < -26; y += 26) {
        const [a, z] = [y, y + 26].map((v) => 4 + Math.round(((-5 - v) / -top) * 9))
        line(dark, x - a, y, x + z, y + 26)
        line(dark, x + a, y, x - z, y + 26)
        d(body, x - a, y, 2 * a, 1)
      }
      d(dark, x - 16, top - 3, 33, 5)
      d(rim, x - 16, top + 2, 33, 1)
      yield
    }
    d(dark, 0, -6, long, 5)
    d(body, 0, -5, long, 2)
    d(rim, 0, -1, long, 1)
    for (let x = 3; x < long; x += 8) d(dark, x, -1, 3, 2)
  },
})
