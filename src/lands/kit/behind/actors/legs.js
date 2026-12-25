import { once } from '../marks.js'
import { toward } from '../../numbers.js'
import { alongOf, seen, sound } from '../stage.js'
import { dark, edge, rim, seldom, wings } from './usual.js'

const R = Math.round
const S = Math.sin
const C = Math.cos

/**
 * Somebody walks past close by, so tall that only boots and the hem of a coat are in the picture.
 * `many` is how many follow each other; the last one stops for a moment.
 */
export function legs({ way = 1, many = 2, pace = 150, ...rest } = {}) {
  // Boot and shin in one, the knee is out of the picture.
  const leg = once(70, 330, ({ d, rnd }) => {
    for (let y = 0; y < 330; y++) {
      const r = y < 236 ? 15 - y * 0.014 : 13 + (y - 236) * 0.03
      d(dark, 26 - r, y, 2 * r)
      if (rnd() < 0.85) d(rim, 26 - r, y)
      if (y < 200 && rnd() < 0.1) d(edge, 26 - r + 4 + rnd() * 12, y, 1, 5 + rnd() * 10)
    }
    for (let y = 0; y < 26; y++) {
      const toe = 30 * Math.sqrt(Math.min(1, y / 15))
      d(dark, 11, 300 + y, 18 + toe)
    }
    d(dark, 9, 324, 54, 6)
    for (const y of [232, 238]) d(edge, 12, y, 27, 2)
    for (let y = 262; y < 304; y += 8) {
      d(edge, 27 + (y - 262) * 0.2, y, 7, 1)
      d(edge, 29 + (y - 262) * 0.2, y + 3, 5, 1)
    }
    d(edge, 38, 305, 13)
  })
  const hem = once(150, 120, ({ d, rnd }) => {
    for (let x = 0; x < 150; x++) {
      const low = 86 + 14 * S(x * 0.045 + 1) + 5 * S(x * 0.21) + (x % 23 < 2 ? -9 : 0)
      d(dark, x, 0, 1, low * Math.min(1, 0.55 + Math.min(x, 150 - x) * 0.03))
      if (x % 23 > 19) d(edge, x, 0, 1, low * 0.8)
      if (rnd() < 0.8) d(rim, x, low * Math.min(1, 0.55 + Math.min(x, 150 - x) * 0.03) - 3, 1, 2)
    }
  })
  const apart = 270
  return {
    act: {
      name: 'legs',
      large: true,
      passes: true,
      fade: 0.8,
      lasts: 5,
      begin(it, w) {
        it.x = alongOf(it, w) * it.layer.rate - way * (w.reduced ? 150 : wings + 60)
        it.walked = it.stood = 0
      },
      hold() {},
      step(it, w, dt) {
        const place = seen(it, w).x * way - (many - 1) * apart
        // The last one has seen something, about where she is not.
        const waits = place > -150 && place < 0 && it.stood < 1.8
        if (waits) it.stood += dt
        it.speed = toward(it.speed ?? 1, waits ? 0 : 1, dt * 1.8)
        const before = Math.floor(it.walked / 80)
        it.x += way * pace * it.speed * dt
        it.walked += pace * it.speed * dt
        if (Math.floor(it.walked / 80) !== before) sound(it, w, 'steps', { volume: 0.8 })
        if (place > wings + 100 || place < -5 * wings) it.over = true
      },
      paint(it, { ctx }, s) {
        const swing = it.walked / 80
        ctx.save()
        ctx.translate(R(it.x), 0)
        if (way < 0) ctx.scale(-1, 1)
        for (let n = 0; n < many; n++) {
          const u = -n * apart
          for (const phase of [0, 0.5]) {
            const p = (swing * 0.5 + phase + n * 0.3) % 1
            const planted = p < 0.6
            const dx = planted ? 48 - p * 160 : -48 + ((p - 0.6) / 0.4) * 96
            const up = planted ? 0 : 20 * S(((p - 0.6) / 0.4) * Math.PI)
            ctx.drawImage(leg(), R(u + dx) - 26, R(s.bottom - 318 - up))
          }
          ctx.drawImage(
            hem(),
            R(u - 78 + 5 * S(swing * Math.PI)),
            R(s.top - 26 + 3 * C(swing * 2 * Math.PI)),
          )
        }
        ctx.restore()
      },
    },
    comes: seldom,
    ...rest,
  }
}
