import { ink } from '../../../art/brush.js'
import { decor } from '../../kit/paint/decor.js'

// Straw on the floor, thin from end to end and worn through in two places by many knees.
const tones = ['#6d3945', '#a8623f', '#c98a4b', '#e8bd6e']

/** @param {{ wide?: number, [more: string]: any }} options */
export const straw = ({ wide = 64, ...more } = {}) => ({
  kind: decor({
    w: wide,
    h: 6,
    layer: -1,
    paint({ d, rnd }) {
      for (let n = 0; n < wide * 1.3; n++) {
        const x = 3 + rnd() * (wide - 12)
        const worn = Math.min(Math.abs(x - wide * 0.36), Math.abs(x - wide * 0.62)) < 5
        if (worn && rnd() < 0.85) continue
        const thin = Math.min(x, wide - x) / (wide / 2)
        const y = 5 - Math.floor(rnd() * 3 * Math.min(1, thin * 2))
        const long = 3 + rnd() * 6
        d(ink, x, y + 1, long, 1)
        d(tones[Math.floor(rnd() * 4)], x, y, long, 1)
        if (rnd() < 0.25) d(tones[3], x + long, y - 1, 2, 1)
      }
    },
  }),
  w: wide,
  h: 6,
  ...more,
})
