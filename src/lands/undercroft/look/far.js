import { rolling } from '../../kit/behind/marks.js'
import { front, parts, windowsOf } from './house.js'

// Behind the houses there are more houses, as far down as one can see. They lie as they fell.
const R = Math.round

/** Dusk in still bands, lightest where the street once ran. */
export function hollow({ tones, high = 420, low = 420, every = 40, long: period = 1280 }) {
  const line = rolling(period, [
    [1, 9],
    [2, 5],
    [7, 2],
  ])
  const middle = tones.length - 1
  return {
    period,
    up: high,
    down: low,
    over: tones[0],
    under: tones[0],
    ground: () => 0,
    *paint({ d }) {
      d(tones[0], 0, -high, period, high + low)
      for (let n = 1; n <= middle; n++) {
        const reach = (middle - n + 1) * every
        for (let x = 0; x < period; x += 2) {
          const bend = line(x + n * 190)
          const [a, z] = [R(-reach * 1.15 + bend), R(reach * 0.8 + bend)]
          d(tones[n], x, a, 2, z - a)
          for (let j = 0; j < 4; j++)
            if ((x / 2 + j) % (j < 2 ? 2 : 4) === 0) {
              d(tones[n], x, a - 2 - j * 3, 2, 1)
              d(tones[n], x, z + 1 + j * 3, 2, 1)
            }
        }
        yield
      }
    },
  }
}

/**
 * Houses in a slope, `[x, y, turn, wide, tall]` from the middle of the layer, `turn` in quarters. `tones` as in
 * the walls: wall, shade, light, line, glass, lit, roof, tiles; the last one is the earth they lie in.
 * No window is lit in the drawing itself: `panes` says where each is, and `behind/windows.js` lights them.
 */
export function town({
  houses,
  tones,
  burning = 0.15,
  seed = 0,
  high = 30,
  down = 420,
  long: period = 1280,
}) {
  const line = rolling(
    period,
    [
      [2, high * 0.5],
      [5, high * 0.4],
      [9, high * 0.2],
    ],
    seed,
  )
  const soil = tones.at(-1)
  const inks = tones.map((tone, part) => (part === parts.lit ? tones[parts.glass] : tone))
  const lying = houses.map(([x, y, turn, wide, tall], i) => ({
    x,
    y,
    c: Math.cos((turn * Math.PI) / 2),
    s: Math.sin((turn * Math.PI) / 2),
    wide,
    tall,
    n: i * 13 + seed,
    burning,
  }))
  return {
    period,
    panes: lying.flatMap((house) =>
      windowsOf(house).map(({ u, v, lit }) => ({
        x: house.x + (u - house.wide / 2) * house.c + v * house.s,
        y: house.y + (u - house.wide / 2) * house.s - v * house.c,
        c: house.c,
        s: house.s,
        lit,
      })),
    ),
    seed,
    up: 330,
    down,
    over: null,
    under: soil,
    ground: line,
    *paint(b) {
      for (const house of lying) {
        const { x, y, c, s, wide, tall } = house
        const reach = Math.ceil(Math.hypot(wide / 2, tall + wide * 0.65))
        for (let dy = -reach; dy <= reach; dy++) {
          let [from, tone] = [0, null]
          for (let dx = -reach; dx <= reach + 1; dx++) {
            const part =
              dx > reach
                ? parts.none
                : front(Math.floor(dx * c + dy * s + wide / 2), Math.floor(dx * s - dy * c), house)
            const next = part === parts.none ? null : inks[part]
            if (next === tone) continue
            if (tone)
              for (const lap of [-period, 0, period])
                if (x + lap + dx > 0 && x + lap + from < period)
                  b.d(tone, x + lap + from, y + dy, dx - from, 1)
            ;[from, tone] = [dx, next]
          }
        }
        yield
      }
      for (let x = 0; x < period; x++) {
        const top = R(line(x) + 2 * Math.sin(Math.floor(x / 5) * 9.7 + seed))
        b.d(soil, x, top, 1, down - top)
        b.d(tones[2], x, top)
      }
    },
  }
}
