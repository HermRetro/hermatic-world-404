import { ink, peach, cream } from '../../../art/brush.js'
import { poses } from '../../kit/behind/marks.js'
import { speck } from '../../kit/paint/raster.js'
import { below, hookOf, leftOf } from '../line.js'

// The far town: forty houses with one lit window each, miles behind the mountains. It hangs on a wire as well.
// Ahead of the Tunnel its windows go out one after another, and behind it they come on again.
const apart = 160
const count = 44
const kinds = 6
const R = Math.round
const tones = ['#0e1230', '#131738', '#4a4a7a']

const house = poses(
  40,
  64,
  ({ d }, n) => {
    const wide = 16 + ((n * 7) % 11)
    const high = 18 + ((n * 11) % 17)
    const half = wide >> 1
    // Two threads and a lath, then the front of a house and nothing behind it.
    for (const x of [-half + 2, half - 3]) d(tones[2], x, 0, 1, 10)
    d(tones[2], -half, 9, wide, 1)
    for (let v = 0; v < high; v++) {
      const roof = n % 3 === 2 ? half : Math.min(half, 3 + v)
      d(tones[n % 2], -roof, 10 + v, 2 * roof, 1)
    }
    d(tones[2], -half, 13, 1, high - 3)
    if (n % 3 === 0) d(tones[0], half - 6, 8, 4, 8)
    if (n % 3 === 1) {
      d(tones[1], -2, 10 + high - 2, 4, 8)
      d(tones[2], -2, 10 + high, 1, 6)
    }
    d(ink, -4 + (n % 4), 20, 7, 8)
  },
  0,
)

const sag = (u) => 9 * 4 * u * (1 - u)

/** Whether the Tunnel lies before a place, a little ahead of it and a little behind. */
function covered(land) {
  const hook = hookOf(land, 't')
  if (below(land, hook)) return () => false
  const left = leftOf(land, hook)
  return (x) => x > left - 130 && x < left + 690
}

export const town = {
  name: 'town',
  step() {},
  paint(it, { d, ctx }, s) {
    const { rate } = it.layer
    const dark = covered(it.land)
    const place = (n) => R((it.land.left - 320 + n * apart) * rate)
    const step = apart * rate
    for (let n = 0; n < count; n++) {
      const x = place(n)
      if (x + step < s.left || x > s.right + 20) continue
      // The wire goes on from house to house, over a small wheel at each.
      for (let u = 0; u < step; u += 3) d('#5f6aa0', x + u, it.y + sag(u / step), 3, 1)
      const kind = R(speck(n, 1, 91) * 97) % kinds
      house(ctx, x, it.y, kind)
      d('#77708c', x - 1, it.y - 1, 3, 3)
      if (dark(x + s.dx)) continue
      const u = x - 3 + (kind % 4)
      d(peach, u, it.y + 21, 5, 6)
      d(cream, u, it.y + 21, 5, 2)
    }
  },
}
