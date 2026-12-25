import { ink } from '../../../art/brush.js'

// A windmill of folded paper on a pencil. There is no wind in here: it turns because she runs past.
const { cos, sin, abs, PI, round: R } = Math
const kind = {
  layer: -2,
  start(it) {
    it.turned = 0.4
    it.pace = 0
  },
  step(it, w, dt) {
    const h = w.hero
    if (abs(h.x - it.x) < 40 && abs(h.y - it.y) < 40 && abs(h.vx) > 40) {
      if (abs(it.pace) < 2) w.noise('flap', it.x, it.y - 34, { soft: true })
      it.pace = Math.sign(h.vx) * 11
    }
    it.pace *= 1 - 0.45 * dt
    if (abs(it.pace) < 0.25) it.pace = 0
    it.turned += it.pace * dt
  },
  paint(it, { d, line, disk }, w) {
    const [x, y] = [R(it.x), R(it.y)]
    d(ink, x - 2, y - 36, 5, 36)
    d('#c57351', x - 1, y - 35, 3, 35)
    d('#ffcc87', x - 1, y - 35, 1, 35)
    // Never faster than the eye likes: with reduced motion it only stands differently afterwards.
    const at = w.reduced ? R(it.turned / 3) * 0.4 : it.turned
    for (let n = 0; n < 4; n++) {
      const a = at + (n * PI) / 2
      for (let r = 3; r < 15; r++) {
        const wide = 0.75 * (1 - r / 17)
        const [u, v] = [cos(a), sin(a)]
        const [p, q] = [cos(a + wide), sin(a + wide)]
        line(n % 2 ? '#dfeeff' : '#a45658', x + r * u, y - 36 + r * v, x + r * p, y - 36 + r * q, 2)
      }
      line(ink, x, y - 36, x + 15 * cos(a), y - 36 + 15 * sin(a), 1)
    }
    disk(ink, x, y - 36, 3)
    disk('#ffcc87', x, y - 36, 2)
  },
}
export const pinwheel = (options) => ({ kind, w: 14, h: 40, ...options })
