import { once } from '../marks.js'
import { alongOf, seen, sound } from '../stage.js'
import { dark, edge, rim, seldom, wings } from './usual.js'

const R = Math.round
const S = Math.sin

/**
 * A big dark animal walks past between her and us. Only its back, its head and its horns reach into the
 * picture, and one eye that turns towards us as it goes. `way` is 1 or -1, `pace` its speed, `high` how
 * far up its back comes.
 */
export function beast({ way = -1, pace = 105, high = 150, ...rest } = {}) {
  const long = 330
  const body = once(long, 190, ({ d, disk, rnd }) => {
    // Facing right: rump, a dip, the hump of its shoulders, a low broad head.
    const back = (x) => {
      const u = x / long
      return (
        78 -
        34 * Math.exp(-(((u - 0.2) / 0.16) ** 2)) -
        52 * Math.exp(-(((u - 0.55) / 0.17) ** 2)) -
        14 * u
      )
    }
    for (let x = 0; x < 268; x++) {
      const round = Math.max(0, 16 - x) ** 2 * 0.35 + Math.max(0, x - 236) ** 2 * 0.075
      const y = back(x) + round + 2 * S(x * 0.23) + S(x * 0.61)
      // Its breast curves back under it and hangs in shags.
      const under = x < 226 ? 190 : 190 - (x - 226) * 1.5 + 7 * S(x * 0.9)
      d(dark, x, y, 1, under - y)
      if (rnd() < 0.7) d(rim, x, y)
      if (rnd() < 0.5) d(edge, x, y + 2, 1, 2 + rnd() * 9)
      // Tufts lie along its back, combed towards the tail.
      if (rnd() < 0.24) for (let k = 0; k < 6; k++) d(dark, x - k, y - 4 + k * 0.7, 2, 5)
    }
    disk(dark, 262, 88, 37, 30)
    disk(dark, 292, 104, 25, 18)
    disk(dark, 304, 110, 15, 12)
    for (let n = 0; n < 26; n++) d(dark, 232 + rnd() * 58, 108 + rnd() * 10, 3, 14 + rnd() * 20)
    for (let n = 0; n < 34; n++) {
      const u = rnd()
      d(n % 3 ? edge : rim, 236 + u * 62, 61 + u * u * 32 + rnd() * 12, 1, 3 + rnd() * 5)
    }
    // One horn whole, one broken off short.
    for (let k = 0; k < 40; k++) {
      const a = k / 40
      const w = 7 * (1 - a) + 1
      d(dark, 262 + 30 * S(a * 1.7), 66 - 34 * a + 8 * a * a, w, w)
      if (k > 3) d(rim, 262 + 30 * S(a * 1.7), 66 - 34 * a + 8 * a * a)
    }
    for (let k = 0; k < 13; k++) d(dark, 244 + k * 0.7, 66 - k, 8 - k * 0.2, 4)
    d(edge, 252, 53, 7)
    for (let k = 0; k < 17; k++) d(dark, 240 - k, 74 + k * 0.7, 7, 6 - k * 0.2)
    d(edge, 226, 85, 12)
  })
  return {
    act: {
      name: 'beast',
      large: true,
      passes: true,
      fade: 0.8,
      lasts: 6,
      begin(it, w) {
        // With reduced motion it stands behind her, so that it does not hide her.
        it.x = alongOf(it, w) * it.layer.rate - way * (long / 2 + (w.reduced ? 50 : wings))
        it.walked = 0
      },
      hold() {},
      step(it, w, dt) {
        const before = Math.floor(it.walked / 58)
        it.x += way * pace * dt
        it.walked += pace * dt
        if (Math.floor(it.walked / 58) !== before) sound(it, w, 'footfall', { volume: 0.8 })
        const place = seen(it, w).x * way
        if (place > wings + long / 2 || place < -3 * wings) it.over = true
      },
      paint(it, { ctx, d }, s) {
        const x = R(it.x)
        const step = it.walked / 58
        const y = R(s.bottom - high - 26 + 3 * S(step * 2 * Math.PI) + 34 * (1 - Math.min(1, it.shown)))
        ctx.save()
        ctx.translate(x, y)
        if (way < 0) ctx.scale(-1, 1)
        // The shoulders and the rump do not rise together.
        const roll = R(2 * S(step * 2 * Math.PI + 2))
        ctx.drawImage(body(), 0, 0, 120, 190, -long / 2, roll, 120, 190)
        ctx.drawImage(body(), 120, 0, long - 120, 190, -long / 2 + 120, 0, long - 120, 190)
        ctx.restore()
        // Half asleep, until it has nearly passed.
        const place = seen(it, s.w).x * way
        const open = place > -60 && place < 170 ? 4 : 1
        const ex = x + way * (274 - long / 2)
        d('#4a3a44', ex - 4, y + 86, 9, 7)
        d('#d9985a', ex - 3, y + 91 - open, 7, open)
        if (open === 1) return
        d('#ffe4a0', ex - 3, y + 87, 7)
        d(dark, ex - 1 + (place > 60 ? -way : 0), y + 87, 2, 4)
      },
    },
    comes: seldom,
    ...rest,
  }
}
