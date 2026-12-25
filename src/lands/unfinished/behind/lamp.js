import { ink } from '../../../art/brush.js'
import { poses } from '../../kit/behind/marks.js'
import { toward } from '../../kit/numbers.js'
import { seen } from '../../kit/behind/stage.js'
import { dimmed } from '../parts/lamp-behind.js'
import { coloured } from './country.js'

// The desk lamp that is the sun here. Its shade turns a little to wherever she is; when she sits down it bends over her.
const R = Math.round
const apart = 640
const from = 420
// How far over the ground of its layer the bulb hangs, and how far down it bends.
const hangs = -112
const bends = 20
const [body, light, edge] = ['#1b3059', '#3a6696', '#14234a']

const glow = poses(
  132,
  132,
  ({ d }) => {
    for (const [r, tone] of /** @type {[number, string][]} */ ([
      [62, '#1b3059'],
      [49, '#23406f'],
      [38, '#2d5283'],
    ]))
      for (let v = -r; v <= r; v++) {
        const half = R(Math.sqrt(r * r - v * v) / 2) * 2
        for (let u = -half; u < half; u += 2) if (r < 40 || (u / 2 + v) % 2 === 0) d(tone, u, v, 2, 1)
      }
  },
  66,
)
/** The shade in five turns, lit (0 to 4) and out (5 to 9). */
const shade = poses(
  130,
  110,
  ({ d, disk }, n) => {
    const out = n > 4
    const turn = (n % 5) - 2
    const lean = (v) => R(turn * (v + 48) * 0.16)
    disk(out ? '#1b3059' : '#c9d4dc', lean(0), 0, 27)
    disk(out ? '#2d5283' : '#fff3bb', lean(0) - 3 + turn, -3, 21)
    if (out) disk('#ed965b', lean(0) + turn, -2, 3)
    for (let v = -52; v < -6; v++) {
      const half = R((v < -40 ? 9 : 9 + (v + 40) * 0.95) / 2) * 2
      const x = lean(v)
      d(ink, x - half, v, 2 * half, 1)
      d(light, x - half, v, 2, 1)
      d(edge, x - half + 4, v, R(half / 3) * 2, 1)
    }
  },
  70,
)

export const lamp = (on) => ({
  on,
  act: {
    name: 'lamp',
    start(it) {
      it.low = it.turn = 0
    },
    hold(it, w) {
      it.low = 0
      it.turn = look(it, w)
    },
    step(it, w, dt) {
      const still = w.quiet >= 1
      it.low = toward(it.low, still ? 1 : 0, dt / (still ? 3 : 1.6))
      it.turn = toward(it.turn, look(it, w), dt * 1.1)
    },
    paint(it, { ctx, line, disk }, s) {
      const dim = dimmed(s.w, it.land)
      const alpha = ctx.globalAlpha
      const n = R(it.turn) + 2
      for (let x = nearest(s.left); x < s.right + 140; x += apart) {
        const u = it.low * it.low * (3 - 2 * it.low)
        const y = s.foot + hangs + R(bends * u)
        ctx.globalAlpha = alpha * (1 - dim)
        glow(ctx, x, y)
        ctx.globalAlpha = alpha
        const elbow = [x + 66 + R(8 * u), y - 104 + R(6 * u)]
        for (const [tone, wide] of [
          [ink, 7],
          [body, 3],
        ]) {
          line(tone, x, y - 50, ...elbow, wide)
          line(tone, ...elbow, x - 30, y - 330, wide)
        }
        disk(ink, ...elbow, 8)
        disk(body, ...elbow, 5)
        shade(ctx, x, y, n + (dim > 0.5 ? 5 : 0))
        s.shine(x, y, 70 + R(24 * u), '#ffe9b0', 0.55 * (1 - dim) * (1 - coloured(it.land)))
      }
    },
  },
})

const nearest = (left) => Math.floor((left - 140 - from) / apart + 1) * apart + from

/** -2 to 2: which way she is from the lamp she sees. */
function look(it, w) {
  it.x = from
  const { x } = seen(it, w)
  const near = ((((x + apart / 2) % apart) + apart) % apart) - apart / 2
  return Math.max(-2, Math.min(2, -near / 90))
}
