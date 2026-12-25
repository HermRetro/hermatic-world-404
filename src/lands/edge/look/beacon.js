import { lanternFar } from '../../kit/behind/index.js'
import { speck } from '../../kit/paint/raster.js'

// Far out hangs one more piece of the road, and on it somebody goes up and down with a lamp. Whoever sits on
// the bench at the end of the road is shown the five lights.
const R = Math.round
const [body, shade, lit] = ['#c39bae', '#a487a3', '#f1d8d0']
const air = { body, shade: '#6d5877', lit, rim: '#ead0b4' }
const half = 62

function ledge({ d }, x, y) {
  for (let u = -half; u < half; u += 2) {
    const v = u / half
    const deep = R(30 * (1 - v * v) ** 0.7 + 9 * speck(u, 1, 17))
    d(body, x + u, y, 2, deep)
    d(shade, x + u, y + deep - R(deep * 0.35), 2, R(deep * 0.35))
    d(lit, x + u, y, 2, 1)
  }
  // What is left of a kerb, and of a lamp that is out.
  for (let u = -44; u < 50; u += 14) d(lit, x + u, y - 2, 8, 2)
  d(shade, x + 40, y - 15, 2, 15)
  d(shade, x + 38, y - 17, 6, 4)
}

/** On a layer without a picture of its own, whose `y` is where he walks. */
export function beacon(options) {
  const far = lanternFar({ air, ...options })
  const { paint } = far.act
  return {
    ...far,
    act: {
      ...far.act,
      paint(it, b, s) {
        ledge(b, R(it.homeX), R(it.y))
        paint(it, b, s)
      },
    },
  }
}
