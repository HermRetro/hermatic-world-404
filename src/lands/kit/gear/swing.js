import { clamp } from '@hermretro/hermatic-engine/core/math'
import { fits, footingAt, shiftX, shiftY } from '../body.js'
import { wayOf } from '../keys.js'
import { sense } from '../sense.js'
import { hands, longest, mouthX, mouthY, shortest } from './plugs.js'

const pull = 1100
const pump = 330
const reeling = 110
const fastest = 640
// What the air takes off a swing: little while she drives it, more once she only hangs, and the
// last small swings die at once.
const dragOn = (driven, speed) => (driven ? 0.1 : 0.7 + 30 / (12 + Math.abs(speed)))

/**
 * Her swing on the cable, and the climb over an edge at its end. Returns `swing(h, lift)`, which hangs her on it.
 * `tied()` is what the other end is in, or null once nothing holds it; `whistle(h)` brings the cable home.
 */
export function swinging(w, { tied, whistle }) {
  function swing(h, lift = 0) {
    const s = sense(h)
    const ring = tied()
    const long = Math.hypot(h.x - mouthX(ring), h.y - s * hands - mouthY(ring))
    h.hold = {
      kind: 'cable',
      stance: 'hang',
      step,
      long: clamp(long, shortest, longest),
      lift,
      x: mouthX(ring),
      y: mouthY(ring),
      side: 0,
    }
    h.ground = null
    h.swimming = h.low = h.aloft = h.flung = false
    h.buffer = h.coyote = h.sit = 0
    h.dropping = 0.05
  }

  // A pendulum with her weight at the end. The cable only ever pulls: thrown up
  // past the ring she is free for a moment, until it draws tight again.
  function step(h, input, dt) {
    const { hold } = h
    const s = sense(h)
    const ring = tied()
    if (!ring) return (h.hold = null)
    if (input.jump) return letGo(h, input)
    // A socket on a lift or a carriage takes her along.
    const x0 = mouthX(ring)
    const y0 = mouthY(ring)
    const rideX = (x0 - hold.x) / dt
    const rideY = (y0 - hold.y) / dt
    hold.x = x0
    hold.y = y0

    const direction = wayOf(input)
    if (direction) h.dir = direction
    let handsX = h.x
    let handsY = h.y - s * hands
    const far = Math.max(1, Math.hypot(handsX - x0, handsY - y0))
    const steep = ((handsY - y0) * s) / far
    if (direction && steep > 0) {
      // Leaning with the swing drives it; leaning against it hardly slows her.
      const help = h.vx * direction >= -4 ? 1 : 0.3
      h.vx += direction * pump * help * steep * steep * dt
    }
    h.vy += s * pull * dt
    w.forces(h, input, dt)

    const way = Number(!!(input.down || input.drop)) - Number(!!(input.up || input.upTap))
    if (way < 0 && overEdge(h, direction || Math.sign(x0 - h.x))) return
    const before = hold.long
    let reel = way * reeling * dt
    if (hold.lift > 0) {
      reel = -reeling * dt
      hold.lift += reel
    }
    hold.long = clamp(before + reel, Math.min(shortest, before), longest)

    handsX += h.vx * dt
    handsY += h.vy * dt
    const dx = handsX - x0
    const dy = handsY - y0
    const reach = Math.hypot(dx, dy) || 1
    let aimX = handsX
    let aimY = handsY
    const tight = reach >= hold.long
    if (tight) {
      const ux = dx / reach
      const uy = dy / reach
      aimX = x0 + ux * hold.long
      aimY = y0 + uy * hold.long
      // Pulled shorter in full swing she goes faster, the way skaters do.
      let round = ((h.vx - rideX) * uy - (h.vy - rideY) * ux) * (before / hold.long)
      round = clamp(round * (1 - dragOn(direction, round) * dt), -fastest, fastest)
      const along = (hold.long - before) / dt
      h.vx = rideX + round * uy + along * ux
      h.vy = rideY - round * ux + along * uy
    }
    settle(h, aimX, aimY + s * hands, x0, y0, tight)
    if (!h.hold) return
    // One creak at the end of every swing.
    const side = Math.sign(h.vx)
    if (side && side !== hold.side && Math.abs(h.x - x0) > 18) w.noise('creak', x0, y0, { quiet: true })
    if (side) hold.side = side
  }

  // Up at the brink of a wall she pulls herself over it: first up, then onto it.
  function overEdge(h, way) {
    const s = sense(h)
    const x = Math.round(h.x)
    const y = Math.round(h.y)
    if (!way || h.vx * way < -30 || fits(w, h, x + way * 2, y)) return false
    for (let rise = 6; rise <= hands + 6; rise++)
      for (let u = 14; u >= 8; u -= 3) {
        const spot = { x: x + way * u, y: y - s * rise }
        if (!fits(w, h, spot.x, spot.y) || !footingAt(w, h, spot.x, spot.y)) continue
        if (!fits(w, h, x, spot.y)) return false
        h.hold = {
          kind: 'cable',
          stance: 'climb',
          step: climbOver,
          long: 0,
          from: { x, y },
          spot,
          u: 0,
        }
        h.dir = way
        h.vx = h.vy = 0
        return true
      }
    return false
  }

  function climbOver(h, input, dt) {
    const { from, spot } = h.hold
    const u = (h.hold.u += dt * 3.2)
    h.y = from.y + (spot.y - from.y) * Math.min(1, u / 0.6)
    h.x = from.x + (spot.x - from.x) * clamp((u - 0.6) / 0.4, 0, 1)
    if (u < 1) return
    h.hold = null
    h.ground = footingAt(w, h, spot.x, spot.y)
  }

  function settle(h, x, y, x0, y0, tight) {
    const { hold } = h
    const s = sense(h)
    if (!shiftX(w, h, x - h.x)) {
      // Against a wall she bumps, and hangs down along it.
      const hard = Math.abs(h.vx)
      if (hard > 90) {
        w.noise('bump', h.x, h.y - s * 20)
        w.puff({ x: h.x + Math.sign(h.vx) * 8, y: h.y - s * 18, count: 5, spread: 26, life: 0.4 })
      }
      h.vx = hard > 50 ? -h.vx * 0.35 : 0
      h.vy *= 0.6
      if (tight) {
        const lean = h.x - x0
        const low = y0 + s * (Math.sqrt(Math.max(0, hold.long ** 2 - lean ** 2)) + hands)
        if ((h.y - low) * s > -3) {
          y = low
          h.vy = 0
        }
      }
    }
    const falling = (y - h.y) * s > 0
    const speed = h.vy
    const support = shiftY(w, h, y - h.y)
    if (support && falling && !(hold.lift > 0)) {
      h.hold = null
      h.ground = support
      h.y = Math.round(h.y)
      h.vy = 0
      return
    }
    // Her head meets a roof: no shorter than this.
    if (!falling && Math.abs(h.y - y) > 1) {
      h.vy = 0
      h.vx *= Math.abs(speed) > 60 ? 0.5 : 0.98
      hold.long = clamp(
        Math.max(hold.long, Math.hypot(h.x - x0, h.y - s * hands - y0)),
        shortest,
        longest,
      )
    }
  }

  function letGo(h, input) {
    const s = sense(h)
    whistle(h)
    if (!(input.down || input.drop)) h.vy -= s * 120
    h.flung = h.aloft = true
    h.grip = 0.22
    w.event ??= 'unplug'
  }

  return swing
}
