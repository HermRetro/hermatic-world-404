import * as art from './art.js'
import { emit } from '../../../../lighting/lights.js'
import { ride } from '../../ride.js'
import { surfaceFrom } from './path.js'
import { ink, red, rose, peach, cream } from '../../../../art/brush.js'
import { wood } from './art.js'
import { prompts } from '../../../words.js'

const R = Math.round
const S = Math.sin

const blade = art.sprite(
  78,
  22,
  art.inked((b) => {
    for (let u = 2; u < 76; u++) {
      const k = (u - 39) / 37
      const half = 5.5 * Math.sqrt(Math.max(0, 1 - k * k)) + 1
      const y = 13 - 7 * k * k * (k > 0 ? 1.1 : 0.8)
      const nick = u % 11 === 0 ? 1 : 0
      b.d(red, u, y - half * 0.5 + nick, 1, half)
      b.d('#c9604f', u, y - half * 0.5 + nick, 1, half * 0.55)
      b.d(peach, u, y - half * 0.5 + nick, 1, 1)
      b.d('#6d3945', u, y + half * 0.5, 1, 1)
      if (u % 8 === 3) b.line('#7a3f52', u, y, u + 4, y + half * 0.45)
    }
    b.line('#6d3945', 70, 5, 76, 1, 2)
  }),
)
const lip = art.sprite(
  78,
  22,
  art.inked((b) => {
    for (let u = 9; u < 68; u++) {
      const k = (u - 39) / 37
      const y = 14 - 7 * k * k
      b.d(u % 11 ? '#a45658' : '#7a3f52', u, y, 1, 3 - R(2 * Math.abs(k)))
      b.d(rose, u, y, 1, 1)
    }
  }),
)

const flies = 7
const leafHigh = (it) => (it.ends[0].y <= it.ends[1].y ? 0 : 1)
const lowering = (it) => it.ty * it.way > 0

/**
 * A leaf as big as a bed, on three vines. She lies down and does nothing: fireflies settle on it one by one
 * and it sinks. Whoever fidgets with Left and Right scares them off and it hardly moves; Up shakes them off for
 * good and it springs back. Jump rolls off.
 * Options: `to` (`[0, 14]`, straight down), `from`, `far`, `when`, `halfway`, `sets`.
 */
export const leaf = ride({
  w: 62,
  h: 24,
  word: prompts.lieDown,
  call: prompts.shake,
  ring: 'rustle',
  stance: 'lie',
  seat: { y: 9 },
  deck: { half: 27, up: 8 },
  bore: { w: 88, h: 58 },
  bare: true,
  brisk: 0.72,
  pull: 0,
  run: 'creak',
  stride: 74,
  start(it, w) {
    const { x, y } = it.ends[leafHigh(it)]
    const roof = surfaceFrom(w, x, y - 60, 130, -1)
    it.knot = roof === null ? y - 84 : roof
    it.hung = roof !== null
    it.calm = 0
    it.settled = 0
  },
  pace(it, w, h, input) {
    const fidget = input.left || input.right
    if (fidget && it.calm > 0.3 && lowering(it)) w.noise('rustle', it.x, it.y)
    it.calm = fidget ? 0 : Math.min(1, it.calm + (it.v > 0 ? 0.018 : 0))
    if (!lowering(it)) return fidget ? 2 : 1.5
    // The first three land at once, so it dips before she can wonder.
    return fidget ? 0.25 : 0.7 + 1.1 * it.calm
  },
  step(it, w, dt) {
    if (!it.trip) it.calm = Math.min(1, it.calm + dt * 0.4)
    const deep = Math.abs(it.y - it.ends[leafHigh(it)].y) / Math.max(1, it.line.length)
    const goal = it.trip && !lowering(it) ? 0 : it.calm ? Math.min(flies, 3 + 5 * deep) : 0
    it.settled += Math.max(-9 * dt, Math.min(7 * dt, goal - it.settled))
  },
  light: (it) => ({ x: it.x, y: it.y - 12, radius: 34 + 9 * it.settled }),
  arrive(it, w) {
    w.puff({ x: it.x, y: it.y, wide: 30, count: 8, colors: ['#91ac76', peach, rose] })
  },
  paint(it, b, w, t) {
    const x = R(it.x)
    const y = R(it.y)
    vine(b, x + 2, it.knot, y - 8, x)
    blade(b.ctx, x, y - 1)
    for (let n = 0; n < flies; n++) {
      // On the rim while it is calm, in a cloud around it when it is not.
      const rest = Math.max(0, Math.min(1, it.settled - n))
      const [u, v] = [-30 + n * 10, -13 - Math.abs(n - 3) * 1.5]
      const swing = w.reduced ? n * 0.9 : t * (0.7 + n * 0.13) + n * 0.9
      const px = x + u * (1 + 0.5 * (1 - rest)) + (1 - rest) * 22 * S(swing)
      const py = y + v - (1 - rest) * (26 + 13 * S(swing * 1.7 + 1))
      const glow = w.reduced ? 1 : 0.7 + 0.3 * S(t * 1.6 + n * 2)
      b.d(ink, R(px) - 1, R(py) - 1, 4, 3)
      b.d(glow > 0.6 ? cream : peach, R(px), R(py), 2, 2)
      emit(b.ctx, px, py, 15 + 7 * glow, undefined, 0.35 + 0.3 * rest)
    }
  },
  near(it, b) {
    const x = R(it.x)
    const y = R(it.y)
    vine(b, x - 25, it.knot, y - 6, x - 8)
    vine(b, x + 26, it.knot, y - 8, x + 9)
    lip(b.ctx, x, y - 1)
  },
  post(b, end, it) {
    if (end.which !== leafHigh(it) || it.hung) return
    // Two logs that lean on each other hold it where there is no roof.
    const x = end.x
    for (const side of [-1, 1]) {
      b.line(ink, x + side * 52 - 4, end.y + 3, x - side * 7 - 4, it.knot - 9, 8)
      b.line(wood.dark, x + side * 52 - 3, end.y + 2, x - side * 7 - 3, it.knot - 9, 6)
      b.line(
        side < 0 ? wood.light : wood.face,
        x + side * 52 - 3,
        end.y + 2,
        x - side * 7 - 3,
        it.knot - 9,
        2,
      )
    }
    for (let i = 0; i < 4; i++) b.d(i % 2 ? '#91ac76' : '#46625c', x - 7, it.knot - 1 + i * 2, 15, 2)
    b.d(ink, x - 7, it.knot + 7, 15, 1)
  },
})

// A vine with small leaves, from its knot to the rim of the leaf.
function vine(b, x, from, to, top) {
  const { f } = b.ctx.getTransform()
  const first = Math.max(from, R(-f) - 4)
  const slant = (y) => {
    const near = Math.min(1, (y - from) / 70)
    return R(top + (x - top) * near)
  }
  for (let y = first; y < to; y++) {
    b.d(ink, slant(y) - 1, y, 3, 1)
    b.d(y % 9 < 5 ? '#46625c' : '#5f8268', slant(y), y)
    if ((y - from) % 23 === 6) {
      const side = (y - from) % 46 === 6 ? 1 : -1
      b.d(ink, slant(y) + (side > 0 ? 1 : -5), y - 1, 5, 4)
      b.d('#91ac76', slant(y) + (side > 0 ? 1 : -4), y, 4, 2)
    }
  }
}
