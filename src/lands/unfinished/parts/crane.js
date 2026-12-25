import { cream, ink } from '../../../art/brush.js'
import { groundAt } from '../../kit/steer.js'

// Birds folded from one square of paper. They sit about in the light and preen what they have for feathers. Whoever runs
// at them sees them go up, and to whoever sits still they come closer than one would think.
const R = Math.round
const white = '#a9cdf0'
const tones = { white: [cream, white], rose: ['#e8a08f', '#c9747a'], blue: ['#8fbce0', '#5b92c4'] }

const luck = (it) => (it.seed = (it.seed * 16807) % 2147483647) / 2147483647

const kind = {
  layer: 1,
  reach: 12,
  returns: true,
  start(it) {
    it.seed = (Math.abs(it.homeX * 31 + it.homeY * 7) | 0) + 11
    it.spots ??= [0]
    it.dir = luck(it) < 0.5 ? -1 : 1
    it.air = null
    it.wait = 1 + 2 * luck(it)
    it.bow = -9
  },
  prompt: (it) => (it.air ? null : 'Touch'),
  wants: () => null,
  // Pulled gently at its tail it beats its wings, as they all do.
  use(it, w) {
    it.bow = w.time
    w.noise('flap', it.x, it.y)
    return 'operate'
  },
  hear(it, w, { name }) {
    if (!it.air && (name === 'thud' || name === 'clack')) rise(it, w)
  },
  step(it, w, dt) {
    const h = w.hero
    if (it.air) return fly(it, w, dt)
    const gap = Math.hypot(h.x - it.x, h.y - it.y)
    if (gap < 40 && (Math.abs(h.vx) > 110 || h.vy > 200)) return rise(it, w)
    it.wait -= dt
    if (it.wait > 0) return
    it.wait = 1.2 + 3 * luck(it)
    if (w.quiet > 0.8 && gap < 220 && gap > 26) {
      const x = it.x + Math.sign(h.x - it.x) * Math.min(18, gap - 22)
      const y = groundAt(w, x, it.y, 24)
      if (y !== null) hop(it, w, x, y)
    } else it.dir = luck(it) < 0.5 ? -1 : 1
  },
  paint(it, b, w, t) {
    const beat = it.air && !w.reduced ? Math.sin(t * 13) : 0
    const flap = w.time - it.bow < 1 && !w.reduced ? Math.sin((w.time - it.bow) * 19) : 0
    bird(b, R(it.x), R(it.y), it.dir, it.air ? beat : flap, !!it.air, tones[it.tone])
  },
}

const hop = (it, w, x, y) => {
  it.air = { x: it.x, y: it.y, X: x, Y: y, u: 0, lasts: 0.34, high: 9 }
  it.dir = Math.sign(x - it.x) || 1
}

function rise(it, w) {
  // To the place that is farthest from her.
  const far = (dx) => Math.abs(it.homeX + dx * 16 - w.hero.x)
  const at = it.spots.reduce((best, one) => (far(one) > far(best) ? one : best))
  const x = it.homeX + at * 16
  const y = groundAt(w, x, it.homeY, 60) ?? it.homeY
  const long = Math.hypot(x - it.x, y - it.y)
  it.air = { x: it.x, y: it.y, X: x, Y: y, u: 0, lasts: 1.1 + long / 150, high: 34 + long / 5 }
  it.dir = Math.sign(x - it.x) || it.dir
  w.noise('wings', it.x, it.y)
}

function fly(it, w, dt) {
  const { air } = it
  air.u = Math.min(1, air.u + dt / air.lasts)
  const { u } = air
  it.x = air.x + (air.X - air.x) * u
  it.y = air.y + (air.Y - air.y) * u - air.high * 4 * u * (1 - u)
  if (u < 1) return
  Object.assign(it, { x: air.X, y: air.Y, air: null, wait: 1.5 })
  w.noise('rustle', it.x, it.y, { soft: true })
}

export function bird({ d }, x, y, dir, beat, air, [light, shade]) {
  const p = (u, v, wide, high, tone) => d(tone, dir > 0 ? x + u : x - u - wide + 1, y + v, wide, high)
  // Tail, neck and head are three folds of the same strip.
  for (let n = 0; n < 9; n++) {
    p(-5 - n, -5 - n, 3, 4 - (n >> 2), ink)
    p(5 + (n >> 1), -5 - n, 4, 4, ink)
  }
  for (let n = 0; n < 9; n++) {
    p(-4 - n, -4 - n, 2, 2, shade)
    p(5 + (n >> 1), -4 - n, 2, 3, light)
  }
  p(9, -14, 6, 4, ink)
  p(9, -13, 4, 2, light)
  p(10, -13, 1, 1, ink)
  for (let v = 0; v < 6; v++) {
    p(-7 + v, -7 + v, 15 - 2 * v, 2, ink)
    if (v < 5) p(-6 + v, -6 + v, 13 - 2 * v, 1, v < 2 ? light : shade)
  }
  const high = air || beat ? R(4 + 8 * beat) : 9
  for (let n = 0; n < 9; n++) {
    const v = R((high * n) / 8)
    p(-3 - (n >> 1), -7 - v, 7 - (n >> 1), 3, ink)
  }
  for (let n = 0; n < 8; n++) {
    const v = R((high * n) / 8)
    p(-2 - (n >> 1), -6 - v, 5 - (n >> 1), 1, n % 3 ? light : shade)
  }
}

/** `spots` columns beside its own where it may come down, `tone` 'white', 'rose' or 'blue'. */
export const crane = ({ tone = 'white', ...more }) => ({ kind, tone, w: 20, h: 16, ...more })
