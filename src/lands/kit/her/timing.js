import { sense } from '../sense.js'

// The drawing and the sound each follow her, even when the other is off.
export const sitting = 0.16
export const seated = 0.45
export const dripping = 2

// A whole breast stroke takes 128 pixels. She glides for its first quarter.
export const strokeAt = (way) => Math.floor(((way / 128) % 1) * 18) / 18
export const travel = (h, dt) => (Math.abs(h.vx) > 1 ? Math.abs(h.vx) * dt : 0)

/** Fallen in, she goes under feet first before she thinks of swimming. */
export function swimming() {
  let wet = false
  let plunge = 0
  return (w, h, dt, still) => {
    const v = h.vy * sense(h)
    if (!wet && h.swimming) plunge = !still && v > 150 ? 0.3 : 0
    else plunge -= dt
    wet = !!h.swimming
    if (!wet && h.ride?.stance !== 'swim' && h.hold?.stance !== 'swim') return ''
    if (plunge > 0 && v > 0) return 'plunge'
    if (v > 85) return 'dive'
    if (v < -85) {
      const surface = w?.surface?.(h)
      if (!w || (surface != null && (h.y - surface) * sense(h) > 34)) return 'rise'
    }
    return Math.abs(h.vx) > 24 ? 'stroke' : 'tread'
  }
}
