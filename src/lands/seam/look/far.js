import { rolling } from '../../kit/behind/marks.js'

const period = 1280

/** Bands of air, darker one way, that meet in a loose weave. `then` paints onto them. */
export function woven({ tones, high, low, every, seed = 0, then = null }) {
  const line = rolling(period, [
    [1, 9],
    [3, 5],
    [8, 2],
  ])
  return {
    period,
    seed,
    up: high,
    down: low,
    over: tones[0],
    under: tones.at(-1),
    ground: () => 0,
    *paint(b) {
      const { d } = b
      d(tones[0], 0, -high, period, high + low)
      for (const [n, tone] of tones.slice(1).entries()) {
        for (let x = 0; x < period; x += 2) {
          const y = Math.round(low - (tones.length - 1 - n) * every + line(x + n * 210))
          d(tone, x, y, 2, low - y)
          for (let j = 0; j < 5; j++)
            if ((x / 2 + j) % (j < 2 ? 2 : 4) === 0) d(tone, x, y - 2 - j * 3, 2, 1)
        }
        yield
      }
      then?.(b)
    },
  }
}
