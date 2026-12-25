import { wings } from '../../kit/parts/creatures/wings.js'

// Swallows on a rail. They know the same as those that fly along with a slab: when she lands near them they
// go up, and one after another they come back once it has been quiet for three seconds.
const { swallow } = wings
const trust = 3
const next = 0.7
const R = Math.round
const S = Math.sin

const kind = {
  layer: 1,
  start: (it) =>
    Object.assign(it, { calm: 9, stood: true, clock: 0, wings: swallow, up: it.seats.map(() => 0) }),
  step(it, w, dt) {
    const h = w.hero
    it.clock += dt
    it.calm += dt
    const stands = !!h.ground
    if (stands && !it.stood && Math.hypot(h.x - it.x, h.y - it.y) < it.shy) {
      if (it.calm > trust) w.noise('wings', it.x, it.y - 20)
      it.calm = 0
    }
    it.stood = stands
    for (const n of it.up.keys()) {
      const goal = it.calm < trust + n * next ? 1 : 0
      it.up[n] += Math.max(-dt / 0.8, Math.min(dt / 0.6, goal - it.up[n]))
    }
  },
  paint(it, b, w, t) {
    for (const [n, [col, up]] of it.seats.entries()) {
      const [x, y] = [it.x + col * 16, it.y - up]
      const u = it.up[n]
      if (!u) {
        const face = w.hero.x > x ? 1 : -1
        swallow.draw(it, b, w, n, R(x), R(y), face, S(t * 1.3 + n * 2.4) > 0.9 ? 'up' : 'sit')
        continue
      }
      const a = t * (1.7 + 0.2 * n) + n * 2
      const [far, high] = [70 * S(a), 60 + 24 * S(a * 1.6)]
      const e = u * u * (3 - 2 * u)
      swallow.draw(it, b, w, n, R(x + far * e), R(y - 6 - high * e), Math.cos(a) > 0 ? 1 : -1, 'fly')
    }
  },
}

/** `seats` `[squares to the side, pixels up]` from its foot, `shy` how near a landing of hers counts. */
export const perched = (options) => ({ kind, era: 'now', shy: 130, w: 96, h: 90, ...options })
