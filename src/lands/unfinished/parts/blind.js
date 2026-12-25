import { warm } from '@hermretro/hermatic-engine/rendering/batch'
import { cream, ink } from '../../../art/brush.js'
import { emit } from '../../../lighting/lights.js'
import { boxIn, door, joined, measure, room } from '../look/joined.js'

// A sheet rolled up under the batten. A string lets it down, against the light of the lamp behind everything, and
// then one sees what is drawn on its back.
const R = Math.round
const scale = 4
const [falls, climbs] = [0.8, 1.5]

const kind = {
  always: true,
  layer: -3,
  start(it) {
    it.out = it.speed = 0
    it.seen = 0
  },
  step(it, w, dt) {
    const down = w.meets(it)
    if (down && !it.down) {
      w.noise('paper-out', it.x, it.y)
      if (it.says) w.beside = { text: it.says, until: w.time + 6 }
    }
    if (!down && it.down) w.noise('ratchet', it.x, it.y)
    it.down = down
    const was = it.out
    it.out = Math.max(0, Math.min(1, it.out + (down ? dt / falls : -dt / climbs)))
    if (it.out === 1 && was < 1) w.noise('flap', it.x, it.y + it.long)
    it.seen = it.out === 1 ? Math.min(1, it.seen + dt / 1.4) : it.down ? 0 : it.seen
  },
  paint(it, b, w) {
    const { d } = b
    const [x, y] = [R(it.x - it.w / 2), R(it.y)]
    const wide = it.w
    // Four still steps for whoever wants less to move.
    const out = w.reduced ? Math.floor(it.out * 4) / 4 : 1 - (1 - it.out) ** 2
    const long = 7 + R((it.long - 7) * out)
    d('#1b3b70', x, y, wide, long)
    if (out > 0.2) lit(it, b, x, y, wide, long, w)
    d('#4f86bd', x, y, 1, long)
    d('#152c58', x + wide - 3, y, 3, long)
    // The lath in its lower hem.
    d(ink, x - 3, y + long - 1, wide + 6, 5)
    d('#a85c50', x - 2, y + long, wide + 4, 3)
    d('#ffcc87', x - 2, y + long, wide + 4, 1)
    // Its roll, thinner the more of it hangs down, and two hooks in the batten.
    const thick = 11 - R(5 * out)
    d(ink, x - 5, y - thick + 3, wide + 10, thick + 1)
    d('#6f8fb8', x - 4, y - thick + 4, wide + 8, thick - 2)
    d('#c9d4dc', x - 4, y - thick + 4, wide + 8, 2)
    for (const u of [x - 7, x + wide + 3]) {
      d(ink, u, it.top, 4, y - it.top + 3)
      d('#ed965b', u + 1, it.top, 1, y - it.top + 2)
    }
    // The string runs along to where it hangs down.
    d('#c9d4dc', it.string, it.top + 3, x - 6 - it.string, 1)
  },
}

// Seen from behind, the lamp stands in it, and then the drawing comes through.
function lit(it, b, x, y, wide, long, w) {
  const { ctx, d } = b
  ctx.save()
  ctx.beginPath()
  ctx.rect(x, y, wide, long)
  ctx.clip()
  const [u, v] = [x + (wide >> 1), y + R(it.long * 0.46)]
  for (const [r, tone] of [
    [66, '#23508a'],
    [50, '#2d6099'],
    [34, '#3a72a8'],
  ])
    b.disk(tone, u, v, r)
  const seen = w.reduced ? Math.ceil(it.seen) : it.seen
  const [left, top] = [x + R((wide - measure[0] * scale) / 2), y + R((it.long - measure[1] * scale) / 2)]
  if (seen > 0) {
    joined(b, left, top, scale, '#dfeeff', { u: seen })
    if (seen === 1) {
      const [a, c, m, n] = boxIn(room, left, top, scale)
      d('#ed965b', a + 1, c, m - 1, n)
      d('#ffcc87', a + 1, c, m - 1, n >> 1)
      d(cream, a + (m >> 1) - 2, c + 2, 4, 3)
      const [p, q, s, t] = boxIn(door, left, top, scale)
      d('#ffcc87', p, q, s, t)
    }
  }
  ctx.restore()
  if (seen === 1) {
    const [a, c, m, n] = boxIn(room, left, top, scale)
    emit(ctx, a + m / 2, c + n / 2, 44, warm, 0.8)
  }
}

/**
 * - `when` the signal that lets it down
 * - `long` how far it comes down and `w` how wide it is, in pixels
 * - `string` where the string hangs, in pixels of the world, and `top` the lower edge of the batten
 * - `says` what is to be seen on it, for whoever has the picture told
 */
export const blind = (options) => ({ kind, h: 12, free: true, down: false, ...options })
