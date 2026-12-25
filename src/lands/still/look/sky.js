import { rolling } from '../../kit/behind/marks.js'

// It is always the same evening here: cream where the ground must end, plum overhead, in flat bands.
const R = Math.round
const period = 1280
const tones = [
  '#33345a',
  '#413d62',
  '#514868',
  '#5e5470',
  '#715f74',
  '#866b78',
  '#9c7b7b',
  '#b38d7c',
  '#c99e78',
  '#dbb588',
  '#ead09f',
]
const [high, low, every] = [380, 90, 34]

export function sky() {
  const line = rolling(period, [
    [1, 5],
    [3, 3],
    [7, 2],
  ])
  return {
    period,
    up: high,
    down: low,
    over: tones[0],
    under: tones.at(-1),
    ground: () => 0,
    *paint({ d }) {
      d(tones[0], 0, -high, period, high + low)
      for (const [n, tone] of tones.slice(1).entries()) {
        const y0 = low - 40 - (tones.length - 2 - n) * every
        for (let x = 0; x < period; x += 4) {
          const y = R(y0 + line(x + n * 170) * 0.7)
          d(tone, x, y, 4, low - y)
          // Two rows of stitches, where one band is already a little of the next.
          if ((x / 4) % 2) d(tone, x, y - 3, 4, 1)
          if ((x / 4) % 4 === 1) d(tone, x, y - 7, 4, 1)
        }
        yield
      }
    },
  }
}
