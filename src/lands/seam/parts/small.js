import { speck } from '../../kit/paint/raster.js'
import { ink } from '../look/tones.js'
import { isWet } from './sides.js'
import { inSea } from './swim.js'

// The smallest ones. Silverfish run along the skirting boards of the library and are small silver fish in the sea;
// moths go round the lamps, and where the sea is it is something finer, that shines.
const R = Math.round
const S = Math.sin
const { min } = Math

const silver = {
  layer: 1,
  start(it) {
    it.all = Array.from({ length: it.many }, (_, n) => ({
      x: it.homeX + (speck(n, R(it.homeX), 3) - 0.5) * it.roam,
      y: it.homeY,
      dir: n % 2 ? 1 : -1,
      wait: n,
      fear: 0,
      turns: 0,
      n,
    }))
  },
  step(it, w, dt) {
    const h = w.hero
    for (const one of it.all) {
      const wet = inSea(w, one.x, it.homeY - 4)
      const gap = Math.hypot(h.x - one.x, h.y - it.homeY)
      // Whoever sits still is walked round, and nobody minds.
      if (gap < (h.sit > 0.5 ? 9 : 46)) {
        if (!one.fear) w.noise('scuttle', one.x, it.homeY, { soft: true, pitch: 1.6 })
        one.fear = 1.2
        one.dir = Math.sign(one.x - h.x) || 1
        one.wait = 0
      }
      one.fear = Math.max(0, one.fear - dt)
      one.wait -= dt
      const goal = wet ? it.homeY - 14 - 9 * (one.n % 3) - 5 * S(w.time * 0.8 + one.n) : it.homeY
      one.y += Math.max(-60 * dt, min(60 * dt, goal - one.y))
      if (one.wait > 0) continue
      if (one.wait < -1.1 && !one.fear) {
        one.turns++
        one.wait = 0.4 + 2.2 * speck(one.turns, one.n, 7)
        if (Math.abs(one.x - it.homeX) > it.roam / 2) one.dir = Math.sign(it.homeX - one.x)
        else if (speck(one.turns, one.n, 8) < 0.4) one.dir *= -1
      }
      const x = one.x + one.dir * (one.fear ? 150 : 52) * dt
      const y = R(one.y)
      const open = !w.plane.filled(R(x), y - 4, y - 1)
      const held = wet || w.plane.filled(R(x), y, y + 2) || w.plane.boards(R(x), y)
      if (open && held) one.x = x
      else one.dir *= -1
    }
  },
  paint(it, { d }, w, time) {
    const t = w.reduced ? 0 : time
    for (const one of it.all) {
      const [x, y] = [R(one.x), R(one.y)]
      const r = (tone, u, v, wide, high = 1) =>
        d(tone, one.dir > 0 ? x + u : x - u - wide + 1, y + v, wide, high)
      if (inSea(w, one.x, it.homeY - 4)) {
        const flick = Math.floor(t * 6 + one.n) % 2
        r(ink, -5, -5, 11, 5)
        r('#c9dbe6', -4, -4, 9, 3)
        r('#ffffff', -2, -4, 6)
        r('#7f9bb4', -7, -5 + flick, 3, 4)
        r(ink, 3, -3, 1)
        continue
      }
      const run = one.wait <= 0 ? Math.floor(t * 14) % 2 : 0
      r(ink, -5, -3, 10, 3)
      r('#a9b9c8', -4, -3, 8, 2)
      r('#e6f0f6', -1, -3, 4)
      r('#7f9bb4', 5, -4 + run, 2)
      r('#7f9bb4', -7, -2 - run, 2)
    }
  },
}
/** Its square is a stretch of floor. */
export const silverfish = ({ many = 3, roam = 130, ...options } = {}) => ({
  kind: silver,
  many,
  roam,
  w: roam,
  h: 24,
  ...options,
})

const flutter = {
  layer: 4,
  start(it) {
    it.all = Array.from({ length: it.many }, (_, n) => ({ x: it.homeX, y: it.homeY, n, off: 0 }))
  },
  step(it, w, dt) {
    const h = w.hero
    for (const one of it.all) {
      const a = w.time * (1.7 + 0.3 * one.n) + one.n * 2.2
      const wide = 12 + 5 * S(w.time * 0.7 + one.n) + one.off
      let [x, y] = [it.homeX + wide * Math.cos(a), it.homeY + (wide * 0.6 + 3) * S(a * 1.3)]
      // Somebody fast makes a wind, and somebody who sits still is nearly a lamp.
      const gap = Math.hypot(h.x - it.homeX, h.y - 20 - it.homeY)
      if (gap < 60 && Math.hypot(h.vx, h.vy) > 90) one.off = min(34, one.off + 120 * dt)
      else one.off = Math.max(0, one.off - 12 * dt)
      if (one.n === 0 && w.quiet > 0.9 && gap < 230) {
        x = h.x + 13 * Math.cos(a)
        y = h.y - 27 + 5 * S(a * 1.6)
      }
      one.x += Math.max(-110 * dt, min(110 * dt, x - one.x))
      one.y += Math.max(-110 * dt, min(110 * dt, y - one.y))
    }
  },
  over(it, { d }, w, time) {
    const t = w.reduced ? 0 : time
    for (const one of it.all) {
      const [x, y] = [R(one.x), R(one.y)]
      if (isWet(w, one.x, one.y)) {
        // Nobody could say what it is. It has a light of its own.
        const beat = 0.5 + 0.5 * S(t * 1.1 + one.n * 1.9)
        d('#5fb3ae', x - 1, y, 3)
        d('#5fb3ae', x, y - 1, 1, 3)
        d(beat > 0.4 ? '#eefaf0' : '#8fd6c4', x, y)
        continue
      }
      const open = Math.floor(t * 9 + one.n) % 2
      d(ink, x - 3, y - 2, 7, open ? 4 : 2)
      d('#e8d3a8', x - 2, y - 1, 2, open ? 2 : 1)
      d('#e8d3a8', x + 1, y - 1, 2, open ? 2 : 1)
      d('#a08263', x, y - 1, 1, 2)
    }
  },
}
/** Its square is that of a lamp. */
export const moths = ({ many = 3, ...options } = {}) => ({
  kind: flutter,
  many,
  w: 50,
  h: 40,
  free: true,
  ...options,
})
