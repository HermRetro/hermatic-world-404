import { airs } from '../tones.js'
import { halo, once, poses } from '../marks.js'
import { toward } from '../../numbers.js'
import { behindOf, groundAt } from '../stage.js'

const ink = '#0f1229'
const R = Math.round
const S = Math.sin

/** Everything that hangs in a wall gets one: a thin house from its window down to the ground. */
export function house({ d, rnd }, air, wide, high, roof) {
  const half = wide / 2
  for (let y = -high; y < 26; y++) {
    d(air.shade, -half, y, wide)
    d(air.body, -half + 1, y, wide * 0.68)
    if (rnd() < 0.85) d(air.rim, -half, y)
  }
  for (let y = -high + 4; y < 20; y += 7)
    for (let x = -half + (y % 2 ? 2 : 6); x < half - 5; x += 9)
      if (rnd() < 0.42) d(air.shade, x, y, 6, 1)
  for (let j = 0; j < roof; j++) {
    const w = (half + 6) * ((j + 3) / (roof + 2))
    d(air.shade, -w, -high - roof + j, 2 * w)
    d(j % 5 ? air.body : air.shade, -w + 1, -high - roof + j, 1.5 * w)
    if (rnd() < 0.8) d(air.rim, -w, -high - roof + j, 2)
  }
  d(air.shade, -half - 6, -high, wide + 12, 3)
  d(air.shade, half - 11, -high - roof + 1, 6, roof - 4)
  d(air.rim, half - 11, -high - roof + 1, 5)
}

/**
 * A narrow house with one lit window. A hand comes out and waters the plant on the sill, now and then;
 * the plant has grown a little every time she comes back, `grows` times, and then it is in flower. When
 * she sits still the hand waves. With a `hint` it points there instead. `high` is how far up the window
 * is.
 */
export function gardener({ grows = 4, high = 74, air = airs.dusk.mid, lamp = '#ffcc87', ...rest } = {}) {
  const wide = 40
  const own = once(wide + 20, high + 86, (b) => {
    b.ctx.translate((wide + 20) / 2, high + 60)
    house(b, air, wide, high + 26, 22)
    const { d } = b
    d(ink, -13, -high - 15, 26, 31)
    d(air.rim, -13, -high - 16, 25)
    d(lamp, -11, -high - 13, 22, 27)
    d('#fff3bb', -11, -high - 13, 22, 7)
    d('#d98a5c', -11, -high + 6, 22, 8)
    // A lamp and a shelf inside, a little curtain.
    d('#a8604f', -11, -high - 2, 7, 1)
    for (const [x, tall] of [
      [-10, 4],
      [-8, 5],
      [-6, 3],
    ])
      d('#8a4f4a', x, -high - 2 - tall, 1, tall)
    for (let y = 0; y < 14; y++)
      d('#c9735e', 10 - Math.max(0, 5 - y * 0.4), -high - 13 + y, 1 + Math.max(0, 5 - y * 0.4))
    d(ink, -16, -high + 15, 32, 4)
    d(air.rim, -16, -high + 15, 30)
  })
  const plant = poses(
    24,
    34,
    ({ d, line, disk }, n) => {
      d(ink, -4, -7, 9, 8)
      d('#a45658', -3, -6, 7, 6)
      d('#d9785f', -3, -6, 7, 1)
      const tall = 3 + n * 4
      line('#24485a', 0, -7, 1, -7 - tall)
      line('#3f7a79', 0, -7, 0, -7 - tall)
      for (let i = 0; i <= n; i++) {
        const side = i % 2 ? 1 : -1
        const y = -9 - i * 4
        d('#3f7a79', side > 0 ? 1 : -3, y, 3, 2)
        d('#63a78c', side > 0 ? 3 : -4, y - 1, 2, 1)
      }
      if (n < grows) return
      disk('#ed965b', 0, -9 - tall, 3)
      d('#fff3bb', -1, -10 - tall, 3, 3)
    },
    31,
  )
  const sip = 15
  return {
    act: {
      name: 'gardener',
      start(it) {
        it.arm = it.tilt = it.idle = 0
        it.time = 4
      },
      hold(it, w, dt) {
        it.arm = toward(it.arm, 1, dt)
        it.idle = w.quiet >= 1 ? 1 : 0
      },
      step(it, w, dt) {
        it.idle = toward(it.idle, w.quiet >= 1 ? 1 : 0, dt * 1.5)
        if (it.idle === 0) it.time += dt
        const now = it.time % sip
        const pours = now > 2 && now < 6 && it.idle === 0
        it.arm = toward(it.arm, it.idle > 0 || (now > 1 && now < 7) ? 1 : 0, dt * 1.6)
        it.tilt = toward(it.tilt, pours && it.arm === 1 ? 1 : 0, dt * 2)
      },
      paint(it, { ctx, d, line }, s) {
        const x = R(it.x)
        const foot = R(groundAt(it, it.x))
        const sill = foot - high + 15
        ctx.drawImage(own(), x - (wide + 20) / 2, foot - high - 60)
        s.shine(x, foot - high, 34, lamp, 0.6)
        halo(ctx, x, foot - high, 30, lamp)
        plant(ctx, x - 6, sill, Math.max(0, Math.min(grows, s.w.visits(it.land.id) - 1)))
        if (it.arm <= 0) return
        const reach = R((1 - it.arm) * 14)
        const hx = x + 5 + reach
        const free = it.idle > 0.5 || s.w.reduced
        if (free) {
          // Out of the window: a wave, or a finger that means it.
          const way = it.hint ? Math.sign(behindOf(it, s.w, it.hint).x - x) || 1 : 1
          const up = it.hint ? 2 : 9 + R(1.6 * S(s.t * 5))
          const from = x + way * 10
          line('#5b3142', from, sill - 4, from + way * 9, sill - 4 - up * 0.6, 4)
          line('#8a4a56', from, sill - 5, from + way * 9, sill - 5 - up * 0.6, 2)
          d(ink, from + way * 11 - 2, sill - 8 - up, 5, 6)
          d('#f0c4a0', from + way * 11 - 1, sill - 7 - up, 3, 4)
          if (it.hint) d('#f0c4a0', from + way * 13, sill - 6 - up, 4 * way, 1)
          return
        }
        if (hx > x + 16) return
        // Sleeve, hand, can. The can leans over and a thread of water runs into the pot.
        const lean = R(it.tilt * 3)
        d('#5b3142', hx + 3, sill - 13, x + 11 - hx - 3, 5)
        d('#8a4a56', hx + 3, sill - 13, x + 11 - hx - 3, 1)
        d('#f0c4a0', hx + 1, sill - 13, 3, 3)
        d(ink, hx - 4, sill - 13 + lean, 7, 6)
        d('#5f8ea0', hx - 3, sill - 12 + lean, 5, 4)
        line('#5f8ea0', hx - 4, sill - 10 + lean, hx - 8, sill - 13 + lean * 2)
        if (it.tilt < 1) return
        for (let n = 0; n < 3; n++) {
          const fall = (s.t * 2 + n / 3) % 1
          d('#bfe6ea', hx - 9 - fall * 2, sill - 7 + fall * 5, 1, 2)
        }
      },
    },
    ...rest,
  }
}
