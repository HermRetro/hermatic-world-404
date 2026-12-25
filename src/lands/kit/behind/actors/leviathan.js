import { airs } from '../tones.js'
import { halo, limb, once, rippled, smooth } from '../marks.js'
import { toward } from '../../numbers.js'
import { alongOf, seen } from '../stage.js'
import { wings, seldom } from './usual.js'

const S = Math.sin
const R = Math.round

/**
 * Something the size of a village that swims through the depths, with a tree and one lit house on its
 * back. `y` is where it swims, `pace` its speed. It sinks out of the way when something loud happens.
 */
export function leviathan({ way = -1, pace = 17, air = airs.deep.mid, ...rest } = {}) {
  const long = 304
  const lampLit = '#ffcc87'
  const body = once(long, 160, (b) => {
    const { d, disk, line, pine, rnd } = b
    // Facing left. A broad back, a full throat, and then for a long time tail.
    const back = (x) => 84 - 44 * Math.max(0, S(Math.min(1, x / 262) ** 0.72 * Math.PI)) ** 0.75
    const under = (x) => 92 + 40 * Math.max(0, S(Math.min(1, x / 238) ** 0.7 * Math.PI)) ** 0.8
    limb(b, air.shade, [
      [246, 88, 7],
      [262, 78, 9],
      [282, 56, 6],
      [292, 40, 1],
    ])
    limb(b, air.shade, [
      [246, 88, 7],
      [266, 92, 8],
      [286, 104, 5],
      [298, 116, 1],
    ])
    line(air.rim, 254, 76, 288, 42)
    for (let x = 0; x < 256; x++) {
      const y = back(x)
      const low = Math.max(y + 9, under(x))
      d(air.shade, x + 2, y, 1, low - y)
      d(air.body, x + 2, y, 1, (low - y) * 0.52)
      if (rnd() < 0.9) d(air.rim, x + 2, y, 1, rnd() < 0.3 ? 2 : 1)
      // Pleats run along its throat.
      if (x > 8 && x < 118)
        for (let n = 0; n < 5; n++)
          if ((x + n * 5) % 31 > 4) d(air.body, x + 2, low - 5 - n * 6 + x * 0.03)
    }
    for (let x = 0; x < 58; x++) d('#0f1229', x + 3, 97 + 5 * S(x * 0.045) - x * 0.05, 1, 2)
    disk('#0f1229', 66, 88, 4, 3)
    d(lampLit, 64, 87, 3, 2)
    d(air.rim, 61, 83, 10)
    limb(b, '#0f1229', [
      [96, 116, 11],
      [116, 136, 8],
      [142, 152, 2],
    ])
    line(air.rim, 90, 112, 134, 146)
    for (let n = 0; n < 22; n++) d(air.rim, 20 + rnd() * 190, 58 + rnd() * 26, 1 + rnd() * 2)
    // On its back a garden, a tree, a house that has settled a little into the grass.
    for (let x = 74; x < 168; x++) {
      const y = back(x - 2)
      d('#24485a', x, y - 3 - rnd() * 2, 1, 6)
      if (rnd() < 0.16) d('#3f7a79', x, y - 6, 1, 4)
    }
    pine(146, back(144), 38, air.shade, air.rim)
    pine(158, back(156), 23, air.shade, air.rim)
    pine(84, back(82), 17, air.shade, air.rim)
    const foot = R(back(109)) - 1
    d(air.shade, 98, foot - 19, 26, 21)
    d('#3b3350', 99, foot - 18, 24, 17)
    for (let n = 0; n < 9; n++) d(n ? '#6a3f52' : '#a3606a', 104 - n, foot - 28 + n, 14 + 2 * n)
    d(air.shade, 116, foot - 33, 4, 9)
    d(lampLit, 103, foot - 13, 6, 6)
    d('#fff3bb', 103, foot - 13, 6, 2)
    d(air.shade, 105, foot - 13, 1, 6)
    d('#a3606a', 114, foot - 12, 5, 12)
  })
  return {
    act: {
      name: 'leviathan',
      large: true,
      passes: true,
      fade: 3,
      lasts: 14,
      begin(it, w) {
        it.x = alongOf(it, w) * it.layer.rate - (w.reduced ? 0 : way * (wings + 160))
        it.sunk = 0
        it.fright = 0
      },
      hold() {},
      hear(it, name) {
        if (name === 'thud' || name === 'bell' || name === 'crack' || name === 'roar') it.fright = 5
      },
      step(it, w, dt) {
        it.fright = Math.max(0, it.fright - dt)
        it.sunk = toward(it.sunk, it.fright ? 1 : 0, dt * 0.25)
        it.x += way * pace * (1 - 0.5 * w.quiet) * dt
        const place = seen(it, w).x * way
        if (place > wings + 180 || place < -3 * wings) it.over = true
      },
      paint(it, { ctx, d }, s) {
        const { t } = s
        const y = it.y - 76 + 5 * S(t * 0.5) + 90 * smooth(it.sunk)
        ctx.save()
        ctx.translate(R(it.x), R(y))
        if (way > 0) ctx.scale(-1, 1)
        rippled(ctx, body(), -long / 2, 0, (u) => 9 * S(t * 0.9 - u * 0.012) * (u / long) ** 1.6)
        // Smoke from the chimney trails behind the way it swims.
        for (let n = 0; n < 5; n++) {
          const age = (t * 0.35 + n / 5) % 1
          d(air.rim + (age < 0.5 ? '99' : '44'), -34 + age * 34, -3 - age * 15 + 2 * S(age * 9), 3, 2)
        }
        ctx.restore()
        const lampX = it.x + way * 46
        halo(ctx, lampX, y + 31, 17, lampLit)
        s.shine(lampX, y + 31, 20, lampLit, 0.6)
      },
    },
    comes: seldom,
    ...rest,
  }
}
