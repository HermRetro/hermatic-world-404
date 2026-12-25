import { ink } from '../../../art/brush.js'
import { groundAt } from '../../kit/steer.js'

// Silverfish. They live between the sheets, and come out as soon as nothing moves any more: along the edge, a little way
// and a stop, a little way and a stop. They eat commas. When she stirs they are gone, and nobody has seen them.
const R = Math.round
const out = 0.75

const kind = {
  layer: 2,
  start(it) {
    it.all = Array.from({ length: it.many }, (_, n) => ({
      u: 0,
      home: (n - (it.many - 1) / 2) * 26 + ((n * 37) % 11),
      x: 0,
      dir: n % 2 ? 1 : -1,
      wait: 0.4 * n,
      run: 0,
      seed: n * 97 + 13,
    }))
    for (const one of it.all) one.x = it.homeX + one.home
    it.seen = 0
  },
  step(it, w, dt) {
    const h = w.hero
    const near = Math.abs(h.x - it.x) < 260 && Math.abs(h.y - it.y) < 130
    const calm = near && w.quiet > out
    for (const one of it.all) {
      if (!calm) {
        if (one.u > 0.4 && !one.fled) w.noise('scuttle', one.x, it.y, { soft: true })
        one.fled = true
        one.x += one.dir * 150 * dt * (one.u > 0 ? 1 : 0)
        one.u = Math.max(0, one.u - dt * 5)
        if (!one.u) one.x = it.homeX + one.home
        continue
      }
      one.fled = false
      one.wait -= dt
      if (one.wait > 0) continue
      one.u = Math.min(1, one.u + dt * 3)
      if (one.run <= 0) {
        one.seed = (one.seed * 16807) % 2147483647
        const luck = one.seed / 2147483647
        one.run = 14 + 26 * luck
        one.wait = 0.5 + 1.6 * luck
        if (Math.abs(one.x - it.homeX) > it.range) one.dir = -Math.sign(one.x - it.homeX)
        else if (luck < 0.35) one.dir *= -1
        continue
      }
      const x = one.x + one.dir * (w.reduced ? 24 : 58) * dt
      const y = groundAt(w, x, it.y, 40)
      if (y === null) one.dir *= -1
      else one.x = x
      one.run -= 58 * dt
    }
  },
  paint(it, { d }, w, t) {
    for (const one of it.all) {
      if (one.u <= 0) continue
      const x = R(one.x)
      const y = R(groundAt(w, one.x, it.y, 40) ?? it.y) - 1
      const long = R(8 * one.u)
      const p = (u, v, wide, tone, high = 1) =>
        d(tone, one.dir > 0 ? x + u : x - u - wide + 1, y + v, wide, high)
      p(-long, -2, long + 2, ink, 3)
      for (let u = 0; u < long; u++)
        p(-u, u > long - 3 ? -1 : -2, 1, u % 2 ? '#8fa9cc' : '#e6f0f8', u > long - 3 ? 1 : 2)
      const wag = one.run > 0 && !w.reduced ? Math.floor(t * 9) % 2 : 0
      p(2, -3 + wag, 3, '#8fa9cc')
      p(-long - 3, -1 - wag, 3, '#8fa9cc')
    }
  },
}

/** `many` of them, so many pixels to each side at most `range`. */
export const fishes = ({ many = 3, range = 70, ...more } = {}) => ({
  kind,
  many,
  range,
  w: 60,
  h: 8,
  ...more,
})
