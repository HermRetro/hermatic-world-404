import { poses } from '../../kit/behind/marks.js'
import { toward } from '../../kit/numbers.js'
import { behindOf } from '../../kit/behind/stage.js'
import { speck } from '../../kit/paint/raster.js'
import { laneOf } from '../look/breeze.js'
import { gustIn } from '../parts/wind.js'

// Houses that let go. Each hangs under a seed as large as a tree and goes east with everything else that goes over
// the crowns, somebody at home in it. While she sits still they put a light in the window and look down to her.
const R = Math.round
const S = Math.sin
// The far sky is this wide before it begins again.
const round = 1040

const line = '#2b2348'
/** @type {{ wall: string[], roof: (u: number) => number, wide: number, high: number }[]} */
const homes = [
  { wall: ['#5b3a58', '#7a4a5c', '#b0705f'], roof: (u) => 11 * (1 - Math.abs(u)), wide: 24, high: 16 },
  { wall: ['#46406a', '#5d5680', '#8d7f9b'], roof: (u) => 7 * Math.sqrt(1 - u * u * 0.95), wide: 19, high: 13 },
  { wall: ['#684050', '#8d5a5a', '#c98a68'], roof: (u) => 16 * (1 - Math.abs(u) ** 0.7), wide: 16, high: 20 },
] // prettier-ignore

const seed = 34
const cords = 46
const tall = 104

/** Pose n: house n mod 3, from 3 on with a light on. */
const show = poses(
  80,
  tall + 22,
  (b, n) => {
    const { d, disk } = b
    const { wall, roof, wide, high } = homes[n % 3]
    const lit = n > 2
    const top = -tall + 12
    // The seed: a crown of hairs, each with a tuft, light on the left.
    for (let i = 0; i <= 16; i++) {
      const a = Math.PI * (1 + i / 16)
      const long = seed * (0.86 + 0.14 * speck(i, n % 3, 131))
      const [u, v] = [Math.cos(a) * long, S(a) * long * 0.62]
      b.line(i < 9 ? '#8d7f9b' : '#6b6088', 0, top + 18, u, top + 18 + v, 1)
      const tone = i < 6 ? '#f3cf9c' : i < 11 ? '#cfa49a' : '#8d7f9b'
      d(tone, u - 3, top + 17 + v, 7, 1)
      d(tone, u - 1, top + 15 + v, 3, 1)
      if (i % 2) d(tone, u - 2, top + 19 + v, 1, 2)
    }
    disk('#b0705f', 0, top + 19, 3, 4)
    // Two cords down to the ridge.
    for (const side of [-1, 1]) b.line('#8d7f9b', side, top + 22, side * wide * 0.3, top + cords - 2, 1)
    const eaves = top + cords + 8
    for (let u = -wide / 2 - 3; u < wide / 2 + 3; u++) {
      const up = R(roof(u / (wide / 2 + 3))) + 2
      d(line, u, eaves - up, 1, up + 1)
      d(u < 0 ? wall[2] : wall[1], u, eaves - up, 1, 1)
    }
    d(line, -wide / 2 - 1, eaves, wide + 2, high + 2)
    d(wall[1], -wide / 2, eaves, wide, high)
    d(wall[0], wide / 2 - 5, eaves, 5, high)
    d(wall[2], -wide / 2, eaves, 1, high)
    for (let v = 4; v < high; v += 5) d(wall[0], -wide / 2, eaves + v, wide)
    d(line, 1, eaves + high - 10, 6, 10)
    d(line, -wide / 2 + 3, eaves + 3, 7, 7)
    d(lit ? '#ffcc87' : '#3d3a66', -wide / 2 + 4, eaves + 4, 5, 5)
    if (lit) d('#fff3bb', -wide / 2 + 4, eaves + 4, 2, 2)
    // What was tied to it came along: a piece of its balcony, a flower pot, a few roots.
    d(wall[0], -wide / 2 - 4, eaves + high + 1, wide + 9, 2)
    d(wall[2], -wide / 2 - 4, eaves + high + 1, wide * 0.6, 1)
    for (let i = 0; i < 5; i++)
      d(line, -wide / 2 + 2 + i * (wide / 5), eaves + high + 3, 1, 3 + R(speck(i, n % 3, 132) * 8))
  },
  tall + 6,
)

const act = {
  name: 'drifters',
  start(it) {
    it.gone = it.awake = 0
  },
  step(it, w, dt) {
    const lane = laneOf(it.land, it.land.top)
    it.gust = lane ? gustIn(lane, w.hero.x) : 0
    // A little faster in a gust, and nearly at rest while somebody watches them.
    it.gone += (5 + 12 * it.gust) * (1 - 0.75 * it.awake) * dt
    it.awake = toward(it.awake, w.quiet >= 1 ? 1 : 0, dt * 0.35)
  },
  hold(it, w) {
    it.awake = w.quiet >= 1 ? 1 : 0
    it.gust = 0
  },
  paint(it, b, s) {
    const { ctx, d } = b
    const { many } = it
    for (let n = 0; n < many; n++) {
      const pace = 0.7 + 0.5 * speck(n, 1, 133)
      const from = s.left - 120
      const own = it.gone * pace + (n / many) * round + speck(n, 2, 133) * 190
      const x = from + ((((own - from) % round) + round) % round)
      if (x > s.right + 50) continue
      // Never above the picture of the land: there the seed would be cut off.
      const sky = it.land.top - s.dy + tall + 8 + speck(n, 4, 133) * 150
      const y = Math.max(sky, it.y + (speck(n, 3, 133) - 0.5) * it.high) + 5 * S(s.t * 0.5 + n * 2)
      const lit = it.awake > 0.25 + 0.6 * speck(n, 4, 133)
      const kind = n % 3
      show(ctx, x, y, kind + (lit ? 3 : 0))
      const { wide, high } = homes[kind]
      const foot = R(y) - tall + 12 + cords + 8 + high
      // A ladder of knots is let down, and it does not reach.
      const rungs = lit ? R(Math.min(1, (it.awake - 0.5) * 2) * 6) : 0
      for (let i = 0; i < rungs; i++) {
        d('#cfa49a', x + 2, foot + 3 + i * 4, 5, 1)
        d('#7d6480', x + 2, foot + i * 4, 1, 4)
        d('#7d6480', x + 6, foot + i * 4, 1, 4)
      }
      if (!lit) continue
      s.shine(x - wide / 2 + 6, foot - high + 6, 16, '#ffcc87', 0.4)
      const side = Math.sign(behindOf(it, s.w, s.w.hero).x - x) || 1
      d('#4a2f4a', x - wide / 2 + 5 + side, foot - high + 6, 2, 3)
    }
  },
}

/** `many` houses in the sky of the layer `on`, within `high` pixels round `y`. */
export const drifters = ({ many = 6, high = 130, ...more }) => ({ act, many, high, ...more })
