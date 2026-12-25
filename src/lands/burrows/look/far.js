import { limb, rolling } from '../../kit/behind/marks.js'

// What the backdrop of the burrows is painted with, besides what the kit has.
const R = Math.round
const period = 1280

const tones = (back, body, shade, rim, mist) => ({ back, body, shade, rim, mist, lamp: '#ffb45e' })
export const haze = tones('#5f3a52', '#523149', '#452a42', '#7c4c5b', '#6d4356')
export const ridge = tones('#523149', '#432a45', '#39243e', '#77505f', '#5f3a52')
export const thick = tones('#432a45', '#35203a', '#2d1b34', '#6b4150', '#432a45')
const near = tones('#35203a', '#2a1830', '#231429', '#5a3546', '#2f1c36')

/** Forty windows in a wall of earth and roots that has fallen open in two places. */
export function warren() {
  const lid = rolling(period, [[2, 60], [3, 34], [7, 13], [19, 4]], 5) // prettier-ignore
  const bed = rolling(period, [[2, 44], [5, 20], [11, 8], [23, 3]], 8) // prettier-ignore
  const top = (x) => -330 + lid(x)
  const bottom = (x) => -92 + bed(x)
  const windows = []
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
      for (let n = 0; n < 40; n++) {
        const high = n % 5 < 3
        const x = R(((n + 0.2 + rnd() * 0.6) * period) / 40)
        const y = R(high ? top(x) - 26 - rnd() * 210 : bottom(x) + 24 + rnd() * 90)
        windows.push([x, y])
        disk(near.rim, x, y - 6, 6, 8)
        disk('#e08a4c', x, y - 6, 4, 6)
        d('#ffcc87', x - 3, y - 9, 5, 4)
        d(near.body, x, y - 12, 1, 13)
        d(near.body, x - 4, y - 6, 9, 1)
        d(near.rim, x - 7, y + 2, 15, 2)
        d(near.shade, x - 6, y + 4, 13, 2)
      }
    },
    live(b, s) {
      for (let k = Math.floor(s.left / period); k * period < s.right; k++)
        for (const [x, y] of windows)
          if (x + k * period > s.left - 30 && x + k * period < s.right + 30)
            s.shine(x + k * period, s.foot + y - 6, 26, 0xff9a51, 0.5)
    },
  }
}

/** Bright cold air with a few slow shapes in it. */
export const daylight = {
  period,
  up: 600,
  down: 300,
  over: '#dfeee0',
  under: '#7fb6bd',
  ground: () => 0,
  *paint({ d }) {
    const bands = ['#dfeee0', '#c3dfd9', '#a3cfcd', '#7fb6bd']
    for (const [i, tone] of bands.entries())
      for (let x = 0; x < period; x += 2) {
        const y = R(i ? -230 + i * 70 + 9 * Math.sin((x / period) * 2 * Math.PI * (2 + i)) : -600)
        d(tone, x, y, 2, 300 - y)
      }
  },
}

/** Blue depth behind the shaft, one spot of cold in all the brown. */
export const depth = tones('#33405f', '#2b3654', '#232c48', '#4b5f80', '#3c4c6d')
