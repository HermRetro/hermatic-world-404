import { limb, rolling } from '../../kit/behind/marks.js'
import { speck } from '../../kit/paint/raster.js'

// What the backdrop of the burrows is painted with, besides what the kit has.
const R = Math.round
export const period = 1280

const tones = (back, body, shade, rim, mist) => ({ back, body, shade, rim, mist, lamp: '#ffb45e' })
export const haze = tones('#5f3a52', '#523149', '#452a42', '#7c4c5b', '#6d4356')
export const ridge = tones('#523149', '#432a45', '#39243e', '#77505f', '#5f3a52')
export const thick = tones('#432a45', '#35203a', '#2d1b34', '#6b4150', '#432a45')
export const near = tones('#35203a', '#2a1830', '#231429', '#5a3546', '#2f1c36')

const lid = rolling(period, [[2, 60], [3, 34], [7, 13], [19, 4]], 5) // prettier-ignore
const bed = rolling(period, [[2, 44], [5, 20], [11, 8], [23, 3]], 8) // prettier-ignore
const top = (x) => -330 + lid(x)
const bottom = (x) => -92 + bed(x)
/** Where the forty windows are, by their sills. `homes` in behind/folk.js lights them. */
export const windows = Array.from({ length: 40 }, (_, n) => {
  const x = R(((n + 0.2 + speck(n, 1, 61) * 0.6) * period) / 40)
  const up = n % 5 < 3 ? top(x) - 26 - speck(n, 2, 61) * 210 : bottom(x) + 24 + speck(n, 3, 61) * 90
  return [x, R(up)]
})

/** Forty windows in a wall of earth and roots that has fallen open in two places. */
export function warren() {
  return {
    period,
    up: 760,
    down: 260,
    over: near.shade,
    under: near.shade,
    ground: bottom,
    *paint(b) {
      const { d, rnd, disk } = b
      for (let x = 0; x < period; x++) {
        const [a, z] = [R(top(x)), R(bottom(x))]
        d(near.body, x, -760, 1, a + 760)
        d(near.shade, x, -760, 1, a + 700 + 6 * Math.sin(x * 0.09))
        d(near.rim, x, a - 1, 1, 1)
        d(near.body, x, z, 1, 260 - z)
        d(near.shade, x, z + 26 + 6 * Math.sin(x * 0.07), 1, 260 - z)
        d(near.rim, x, z, 1, 1 + (x % 5 ? 0 : 1))
      }
      yield
      // Roots hang out of the broken edge and lie over the lower one.
      for (let n = 0; n < 26; n++) {
        const x = rnd() * period
        const long = 24 + rnd() * 90
        const bow = (rnd() - 0.5) * 40
        const from = top(x) - 12
        limb(b, near.body, [
          [x, from, 5 + rnd() * 3],
          [x + bow * 0.4, from + long * 0.5, 3],
          [x + bow, from + long, 0.6],
        ])
      }
      yield
      for (const [x, y] of windows) {
        disk(near.rim, x, y - 6, 6, 8)
        disk('#e08a4c', x, y - 6, 4, 6)
        d('#ffcc87', x - 3, y - 9, 5, 4)
        d(near.body, x, y - 12, 1, 13)
        d(near.body, x - 4, y - 6, 9, 1)
        d(near.rim, x - 7, y + 2, 15, 2)
        d(near.shade, x - 6, y + 4, 13, 2)
      }
    },
  }
}

/** Blue depth behind the shaft, one spot of cold in all the brown. */
export const depth = tones('#33405f', '#2b3654', '#232c48', '#4b5f80', '#3c4c6d')

/** The bedchamber under everything, green and grey: no lamp has ever been there. */
export const chamber = {
  far: tones('#5a6f78', '#4c5f6b', '#3b4b59', '#6d8388', '#6b8086'),
  mid: tones('#3d4b5a', '#364455', '#2e3a4a', '#6d8388', '#5a6f78'),
  near: tones('#465563', '#273041', '#202736', '#4c5f6b', '#2f3a4b'),
}
