import { warm } from '@hermretro/hermatic-engine/rendering/batch'
import { ink, violet, rose } from '../../../../art/brush.js'
import { emit } from '../../../../lighting/lights.js'
import { flame } from '../fire/flames.js'
import { windAt } from '../currents/winds.js'
import { looks, shown } from './looks.js'

// Lamps, and small living lights. Every one is drawn twice, lit and out, and
// fades between the two; `light` tells the rules what `emit` shows the eye.
const R = Math.round

// How bright a light wants to be, from 0 to 1, by its mood.
const moods = {
  // Draws back from her, unless she sits still.
  shy: (it, w, away) => Math.max(w.quiet, Math.min(1, (away - 44) / 70)),
  // Wakes when she comes.
  bold: (it, w, away) => Math.max(0.12, Math.min(1, (150 - away) / 80)),
  // Only when all is quiet.
  calm: (it, w) => (w.quiet > 0.5 ? (w.quiet - 0.5) * 2 : 0),
}

const cordOf = (it) => (it.hang ? it.cord : 0)
const lampX = (it) => it.x + it.sway
const lampY = (it) => it.y + (it.hang ? it.cord + looks[it.look].h : 0)

/**
 * A lamp. `look` is 'paper', 'storm', 'bulb', 'lantern', 'jar', 'candle', 'mushroom', 'crystal', 'street', 'sign',
 * 'moss' or 'firefly'.
 *
 * - `when` the signal it waits for; without one it always shines
 * - `radius`, `color` (a number such as 0xff9a51) if its own do not suit
 * - `hang` hangs it from the roof on a cord `cord` px long. Paper lanterns, bulbs and lanterns do so by
 *   themselves; they swing when she bumps into them and lean with whatever wind blows there
 * - `mood` 'shy' dims when she comes near, 'bold' wakes when she does, 'calm' shines while she sits still
 * - `faulty` stutters now and then, like a bad contact
 * - `left` turns an arrow sign round
 *
 * @param {Record<string, any>} [options]
 */
export function lamp({
  look = 'lantern',
  when,
  radius,
  color,
  hang,
  cord = 26,
  mood,
  faulty,
  left,
  ...more
} = {}) {
  const own = looks[look]
  const far = radius ?? own.radius
  const tone = color ?? own.color ?? warm
  return {
    ...more,
    when,
    look,
    cord,
    hang: hang ?? !!own.hangs,
    w: own.w,
    h: own.h,
    kind: {
      layer: own.hangs || hang ? 1 : -1,
      start(it, w) {
        it.sway = it.speed = it.air = 0
        it.level = w.meets(it) && !moods[mood] ? 1 : 0
      },
      step(it, w, dt) {
        const h = w.hero
        const away = Math.hypot(it.x - h.x, lampY(it) + own.at - h.y + 18)
        let goal = w.meets(it) ? (moods[mood]?.(it, w, away) ?? 1) : 0
        // Two short gaps in a few seconds, never a flicker.
        if (faulty && !w.reduced && (w.time + it.homeX * 0.37) % 5.3 < 0.9)
          goal *= (w.time * 2.2) % 1 < 0.5 ? 0.25 : 1
        it.level += Math.max(-dt * 5, Math.min(dt * 5, goal - it.level))
        if (it.hang) swing(it, w, h, dt)
      },
      light: (it) =>
        it.level > 0.05
          ? {
              x: lampX(it),
              y: lampY(it) + own.at,
              radius: far * (0.4 + 0.6 * it.level),
              hot: !!own.fire,
            }
          : null,
      paint(it, b, w, t) {
        const { ctx } = b
        const x = R(lampX(it))
        const y = R(lampY(it))
        if (it.hang) {
          b.d(ink, it.x - 3, it.y - 2, 7, 5)
          b.d(violet, it.x - 2, it.y - 1, 5, 2)
          b.line(ink, it.x - 1, it.y + 2, x - 1, y - own.h + 1, 2)
          for (let u = 0; u <= it.cord; u += 5)
            b.d(
              it.level > 0.3 ? rose : violet,
              it.x + (it.sway * u) / (it.cord || 1),
              it.y + 2 + u,
              1,
              3,
            )
        }
        const put = (lit) => ctx.drawImage(shown(look, lit, left ? -1 : 1), x - own.w / 2, y - own.h)
        if (it.level < 1) put(false)
        if (it.level <= 0.02) return
        ctx.globalAlpha = it.level
        put(true)
        ctx.globalAlpha = 1
        if (own.fire && it.level > 0.3)
          flame(b, x, y + own.at + 4, own.fire * it.level, w.reduced ? 0 : t + it.homeX)
        emit(ctx, x, y + own.at, far * (0.4 + 0.6 * it.level), tone, 1.1 * it.level)
      },
    },
  }
}

// A lamp on a cord is a slow pendulum. Whoever bumps it sets it going, and the wind leans on it.
function swing(it, w, h, dt) {
  const y = lampY(it)
  const near = Math.abs(lampX(it) - h.x) < it.w / 2 + 8 && h.y > y - it.h && h.y - 36 < y
  if (near && Math.abs(it.speed) < 30) it.speed += h.vx * 0.3 + (h.vy < 0 ? h.dir * 24 : 0)
  if (w.ticks % 12 === 0) it.air = windAt(w, lampX(it), y - it.h / 2) / 200
  const lean = it.air * cordOf(it) * 0.3
  if (w.reduced) return (it.sway = lean)
  it.speed += (lean - it.sway) * (900 / (it.cord + 20)) * dt - it.speed * 0.9 * dt
  it.sway += it.speed * dt
  const most = cordOf(it) * 0.5
  if (Math.abs(it.sway) > most) {
    it.sway = Math.sign(it.sway) * most
    it.speed *= -0.4
  }
}
