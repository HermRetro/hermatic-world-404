import { rolling } from '../../kit/behind/marks.js'
import { speck } from '../../kit/paint/raster.js'

// Pictures for the distance: water with nothing in it, and rows of pillars and arches that go on for ever.
const R = Math.round

/** Only depth: bands that grow lighter downwards, woven into each other. */
export function drownedAir({ tones, high = 640, low = 420, every = 84 }) {
  const period = 1280
  const line = rolling(period, [
    [1, 9],
    [2, 5],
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
      for (const [n, tone] of tones.slice(1).entries())
        for (let x = 0; x < period; x += 2) {
          const y = R(-high * 0.72 + n * every + line(x + n * 190))
          d(tone, x, y, 2, low - y)
          for (let j = 0; j < 4; j++)
            if ((x / 2 + j) % (j < 2 ? 2 : 4) === 0) d(tone, x, y - 2 - j * 3, 2, 1)
        }
    },
  }
}

/**
 * A nave seen from the side: storeys of arches on pillars. Through the arches one sees the next layer.
 * `bay` pixels from pillar to pillar, `thick` the pillar, `storeys` how high each arcade is from the floor up.
 */
export function arcade({ tones, bay, thick, storeys, long, lamps = 0, seed = 0, down = 420 }) {
  const { body, shade, rim, lamp = '#ffcc87' } = tones
  const up = storeys.reduce((sum, one) => sum + one, 0)
  return {
    period: long,
    seed,
    up,
    down,
    over: body,
    under: shade,
    ground: () => 0,
    *paint(b) {
      const { d } = b
      const wide = bay - thick
      let floor = 0
      for (const [n, tall] of storeys.entries()) {
        // Higher up there are two narrow arches where below there is one.
        const parts = n % 2 ? 2 : 1
        const open = R((wide - (parts - 1) * thick * 0.5) / parts)
        const rise = R(Math.min(open * 0.62, tall * 0.5))
        const top = tall - R(thick * 0.9)
        for (let x = 0; x < long; x++) {
          const u = x % bay
          const inner = u - thick
          let hole = 0
          if (inner >= 0) {
            const v = inner % (open + R(thick * 0.5))
            if (v < open) {
              const t = Math.abs((2 * v) / open - 1)
              hole = top - R(rise * (1 - Math.sqrt(Math.max(0, 1 - t ** 1.7))))
            }
          }
          const y = floor - tall
          d(body, x, y, 1, tall - hole)
          if (hole) d(rim, x, floor - hole - 1, 1, u % 3 ? 1 : 2)
          if (inner === 0 || u === thick - 1) d(shade, x, floor - top, 1, top)
          if (u < thick * 0.35) d(rim, x, y + thick, u < 1 ? 1 : 0.001, tall - thick)
          if (u > thick * 0.6 && u < thick) d(shade, x, y + R(thick * 0.6), 1, tall)
        }
        // A string of stone between the storeys, and rings round the pillars.
        d(rim, 0, floor - tall, long, 1)
        d(shade, 0, floor - tall + 5, long, 2)
        for (let x = 0; x < long; x += bay) {
          for (const v of [0.02, 0.5]) {
            const y = floor - R(top - rise) + R(tall * v)
            d(shade, x - 3, y - 1, thick + 6, 7)
            d(rim, x - 3, y - 1, thick + 6, 1)
          }
          if (lamps && speck(x / bay, n, seed + 3) < lamps) {
            const y = floor - R(top * 0.52)
            d(shade, x + thick * 0.5 - 2, y - 5, 5, 8)
            d(lamp, x + thick * 0.5 - 1, y - 3, 3, 4)
          }
        }
        floor -= tall
        yield
      }
      d(body, 0, 0, long, 3)
      d(rim, 0, 0, long, 1)
      d(shade, 0, 3, long, down)
      // Courses of the floor, wider the nearer they come.
      for (let y = 9, n = 0; y < down; y += 9 + n * 6, n++) d(body, 0, y, long, 1)
    },
  }
}
