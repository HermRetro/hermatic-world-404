import { emit } from '../../../lighting/lights.js'
import { xOf, yOf } from '../places.js'

// The mast goes on over the mountain, thinner from square to square, with a lamp at its end that is seen from far
// away. `[row it begins at, how far its posts stand from the middle]`.
const storeys = [
  [2, 30],
  [-4, 22],
  [-10, 14],
  [-15, 7],
  [-20, 1],
]
const [ink, post, rim] = ['#11172f', '#605878', '#a9a2c0']
const middle = xOf(140)

/** What stands on the summit. Only whoever flies over it sees it. */
export function summit(ctx, { ox, oy, W, H, w }) {
  const [bottom, top] = [yOf(0), yOf(storeys.at(-1)[0])]
  if (oy > bottom || oy + H < top - 90 || ox > middle + 90 || ox + W < middle - 90) return
  const d = (color, x, y, wide, tall) => {
    ctx.fillStyle = color
    ctx.fillRect(Math.round(x), Math.round(y), wide, tall)
  }
  for (const [n, [row, wide]] of storeys.slice(0, -1).entries()) {
    const [next, narrow] = storeys[n + 1]
    const [from, tall] = [yOf(row), (row - next) * 16]
    for (let y = 0; y < tall; y += 2) {
      if (from - y > bottom) continue
      const at = wide + ((narrow - wide) * y) / tall
      const cross = at - (2 * at * y) / tall
      for (const side of [-1, 1]) {
        d(post, middle + side * cross - 1, from - y - 2, 2, 2)
        d(ink, middle + side * at - 3, from - y - 2, 6, 2)
        d(side < 0 ? rim : post, middle + side * at - 2, from - y - 2, 4, 2)
      }
    }
    if (from <= bottom) {
      d(ink, middle - wide - 5, from - 3, wide * 2 + 10, 6)
      d(rim, middle - wide - 4, from - 2, wide * 2 + 8, 1)
      d(post, middle - wide - 4, from - 1, wide * 2 + 8, 3)
    }
  }
  d(ink, middle - 5, top - 9, 10, 10)
  d('#c57351', middle - 4, top - 8, 8, 8)
  d('#ffcc87', middle - 2, top - 7, 4, 3)
  emit(ctx, middle, top - 4, 84, '#c4503c', w.reduced ? 0.45 : 0.45 + 0.1 * Math.sin(w.time * 0.8))
}
