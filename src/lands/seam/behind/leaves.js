import { brush } from '../../../art/brush.js'
import { across, floorOf } from '../parts/sides.js'

// A folio living in the tall window. Its cover opens, the leaves take to
// the water one at a time, and the red bookmark trails after the last one.
// Seen from the bucket the same thing happens the other way round.
const R = Math.round
const S = Math.sin
const deep = '#10243c'
const edge = '#498499'
const glint = '#9cd0be'
const seal = '#ad6860'
const within = (n) => Math.max(0, Math.min(1, n))

function binding({ d, line }, x, y, open, t) {
  for (const dir of [-1, 1]) {
    for (let i = 0; i < 36; i++) {
      const u = i / 36
      const bend = R(9 * open * S(u * 2.3) + 2 * S(u * 3))
      const a = x + dir * i
      d(deep, a, y - bend, 1, 14)
      d('#673e4d', a, y - bend + 4, 1, 8)
      d(seal, a, y - bend + 10, 1, 2)
      d('#416677', a, y - bend + 2, 1, 7)
      d(edge, a, y - bend + 3, 1, 2)
      d('#709b9d', a, y - bend + 1)
      if (i < 5 || i > 30 || i % 7 === 0) continue
      for (const v of [0, 3]) d('#37667a', a, y - bend + 3 + v)
    }
    for (let n = 0; n < 3; n++) {
      const flap = open * (0.6 + 0.3 * S(t * 1.6 - n))
      line(n === 2 ? edge : '#638d95', x, y, x + dir * (33 - n * 3), y - 4 - flap * (10 + n * 7))
    }
  }
  d(deep, x - 1, y, 3, 13)
  for (let n = 0; n < 22; n++) d(seal, x + R(2 * S(t + n * 0.17)), y + 9 + n, 3)
}

function leaf({ d, disk }, x, y, u, t, n) {
  // The first fold in the corner becomes its tail.
  if (u < 0.18) {
    for (let i = 0; i < 18; i++) {
      const a = y + R(3 * S(t + i * 0.23))
      d(edge, x - 9 + i, a, 1, 7)
      d(glint, x - 9 + i, a, 1, 2)
      if (i > 2 && i < 14) d(deep, x - 9 + i, a + 4)
    }
    return
  }
  const fin = R(4 + 1.8 * S(t * 3 + n))
  for (let i = 0; i < 6; i++) {
    const half = R(fin * (1 - i / 7))
    d(seal, x - 14 + i, y - half, 1, half * 2 + 1)
  }
  disk(deep, x, y, 10, 6)
  disk(n === 2 ? seal : '#4a8794', x, y, 9, 5)
  d(glint, x - 6, y - 4, 7, 1)
  d('#6996a2', x - 4, y + 4, 8)
  d(deep, x + 3, y - 3, 4, 4)
  d('#c9d8b2', x + 4, y - 3, 2, 2)
  for (let i = 1; i <= 3; i++) {
    const h = R((u * 50 + i * 9) % 28)
    d(edge, x + 9 + R(3 * S(t - i)), y - h - 5, i === 1 ? 2 : 1, 1)
  }
}

export function leaves(ctx, { w, t, land, ox, oy, W, H }, side) {
  const reverse = side === 'library'
  const mid = across(reverse ? 178 : 66.5)
  const floor = floorOf(reverse ? 16.5 : 32.5)
  if (ox > mid + 76 || ox + W < mid - 76 || oy > floor + 52 || oy + H < floor - 245) return
  const night = w.on(land, 'night')
  const time = w.reduced || night ? 0 : t
  const drift = R(Math.max(-10, Math.min(10, (ox + W / 2 - mid) * 0.055)))
  const x = mid + drift
  const y = floor + (night ? 6 : R(3 * S(time * 0.7)))
  const b = brush(ctx)
  ctx.save()
  ctx.globalAlpha = reverse ? 0.7 : 0.88
  binding(b, x, y, night ? 0 : 0.7 + 0.3 * S(time), time)
  for (let n = 0; n < 3; n++) {
    const clock = night || w.reduced ? 0.12 : ((time * 0.065 + 0.12) % 1)
    const u = ((reverse ? 1 - clock : clock) + n / 3) % 1
    const sway = 22 * S(u * 8 + 0.8)
    const rise = u * (reverse ? 135 : 242)
    ctx.globalAlpha = Math.min(0.88, 1.5 * within(1 - u) * 3) * (night ? 0.62 : 1)
    leaf(b, x + R(sway), y - R(rise) - 17, u, time, n)
  }
  ctx.restore()
}
