import { decor } from '../../kit/paint/decor.js'
import { tones } from '../look/stones.js'

// Splinters of the high voice where they do not belong.
const { dull } = tones.high
const kind = decor({
  w: 70,
  h: 34,
  layer: -1,
  paint({ d, rnd }) {
    // On the flat top of the stump, and fallen down on both sides.
    for (let n = 0; n < 9; n++) d(dull[2 + (n % 3)], 24 + rnd() * 18, 2 + rnd() * 2, 2, 1 + (n % 2))
    for (let n = 0; n < 11; n++) {
      const x = rnd() < 0.5 ? 2 + rnd() * 16 : 50 + rnd() * 16
      d(dull[1 + (n % 4)], x, 31 + rnd() * 2, 2 + (n % 2), 1)
    }
  },
})
export const chips = (options) => ({ kind, w: 70, h: 34, ...options })
