import { ink } from '../../../art/brush.js'
import { speck } from '../../kit/paint/raster.js'
import { at } from '../../kit/place.js'
import { reed } from './wood.js'

// Cattails along the boards of Frog Hall. Whoever runs through them when they are dry leaves a cloud of fluff, and
// in the rain they slap.
const R = Math.round
const S = Math.sin
const fluff = ['#fff3d6', '#e2d79a', '#c9b48c']

const kind = {
  layer: 21,
  start(it) {
    it.stalks = Array.from({ length: it.many }, (_, n) => ({
      dx: R(((n + speck(n, it.salt, 31)) / it.many - 0.5) * it.w),
      tall: 34 + R(speck(n, it.salt, 32) * 26),
      bend: 0,
      speed: 0,
      ripe: speck(n, it.salt, 33) < 0.75,
      shed: -99,
    }))
  },
  step(it, w, dt) {
    const h = w.hero
    if (Math.abs(h.x - it.x) > 420) return
    const wet = /rain|storm/.test(w.weather())
    for (const one of it.stalks) {
      const x = it.x + one.dx
      const near = Math.abs(h.x - x) < 9 && h.y > it.y - one.tall && h.y < it.y + 20
      if (near && Math.abs(h.vx) > 60 && !one.near) {
        one.speed += h.vx * 0.55
        if (wet) w.noise('flap', x, it.y - 30, { volume: 0.5, range: 200 })
        else {
          w.noise('rustle', x, it.y - 30, { volume: 0.5, range: 200 })
          if (one.ripe && w.time - one.shed > 25 && Math.abs(h.vx) > 110) {
            one.shed = w.time
            w.puff({
              x,
              y: it.y - one.tall,
              count: 16,
              spread: 34,
              wide: 8,
              vx: h.vx * 0.12,
              vy: -10,
              gravity: -3,
              life: 4,
              size: 2,
              colors: fluff,
            })
          }
        }
      }
      one.near = near
      one.speed += (-one.bend * 70 - one.speed * 3.4) * dt
      one.bend += one.speed * dt
    }
  },
  paint(it, b, w, t) {
    for (const [n, one] of it.stalks.entries()) {
      const wind = w.reduced ? 0 : 1.6 * S(t * 0.9 + (it.x + one.dx) * 0.02)
      const bend = Math.max(-16, Math.min(16, one.bend + wind + ((n * 7) % 5) - 2))
      const x = it.x + one.dx
      for (let v = 0; v < one.tall; v += 3) {
        const u = x + bend * (v / one.tall) ** 2
        b.d(ink, u - 1, it.y - v - 3, 4, 3)
        b.d(reed[2 + (n % 2)], u, it.y - v - 3, 2, 3)
      }
      const u = R(x + bend)
      const top = it.y - one.tall
      const bare = w.time - one.shed < 25
      b.d(ink, u - 2, top - 11, 6, 13)
      b.d(bare ? '#8d6f74' : '#694459', u - 1, top - 10, 4, 11)
      b.d(bare ? '#a9785c' : '#9f514b', u - 1, top - 10, 2, 11)
      if (one.ripe && !bare) {
        b.d(fluff[1], u - 1, top - 10, 4, 3)
        b.d(fluff[0], u - 2, top - 8, 2, 2)
      }
      b.d(reed[4], u + 1, top - 15, 1, 4)
    }
  },
}

/** `many` of them over `w` pixels. They grow before the boards, so she runs through behind them. */
const cattails = (salt, many, w) => ({ id: 'cattails-' + salt, kind, salt, many, w, h: 60, free: true })

export const cattailBeds = [
  at(327, 27, { ...cattails(1, 4, 50), dy: 12, dx: -7 }),
  at(331, 27, { ...cattails(2, 2, 24), dy: 12, dx: -3 }),
  at(281, 27, { ...cattails(3, 2, 28), dy: 12, dx: 8 }),
]
