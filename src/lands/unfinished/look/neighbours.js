import { warm } from '@hermretro/hermatic-engine/rendering/batch'
import { emit } from '../../../lighting/lights.js'

// A smaller supper is being set out one window at a time. These are
// silhouettes cut from the same paper as the houses, still in the fold.
const R = Math.round
const shadow = '#273250'
const dark = '#493857'
const edge = '#e69a64'
const lamp = '#ffe393'
const flame = '#fff3bb'

function lampLighter(b, x, y, t) {
  const { d } = b
  const lift = R(2 * Math.sin(t * 1.6))
  d(shadow, x - 5, y - 19, 2, 19)
  for (let i = 0; i < 5; i++) d(shadow, x - 6 - (i >> 1), y - 20 + i, 4 + (i >> 1) * 2, 1)
  d(flame, x - 6, y - 15, 4, 2)
  d(shadow, x + 2, y - 14, 6, 14)
  d(shadow, x + 1, y - 18, 7, 7)
  d(shadow, x, y - 16, 3, 2)
  d(edge, x + 2, y - 16)
  b.line(shadow, x + 2, y - 10, x - 3, y - 10 - lift, 2)
  d(flame, x - 2, y - 15, 1, 5 - lift)
}

function guest(b, x, y, t) {
  const { d } = b
  const v = R(1.5 * Math.cos(t * 2))
  d(shadow, x - 7, y - 9, 3, 9)
  d(shadow, x - 8, y - 16, 2, 11)
  d(shadow, x - 7, y - 8, 12, 3)
  d(shadow, x + 3, y - 6, 2, 6)
  d(shadow, x - 5, y - 16, 6, 10)
  d(shadow, x - 6, y - 21, 8, 7)
  d(shadow, x - 8, y - 20, 11, 2)
  d(shadow, x - 5, y - 24, 6, 5)
  d(lamp, x, y - 17)
  b.line(shadow, x, y - 11, x + 5, y - 13 + v, 2)
  d(shadow, x + 3, y - 16 + v, 5, 4)
  d(flame, x + 4, y - 16 + v, 3)
}

function kettle({ d }, x, y, t) {
  for (const u of [-7, 5]) d(shadow, x + u, y - 7, 2, 7)
  d(shadow, x - 9, y - 9, 18, 3)
  d(shadow, x - 6, y - 15, 11, 6)
  d(shadow, x - 4, y - 17, 7, 2)
  d(shadow, x - 2, y - 18, 3, 1)
  d(shadow, x - 8, y - 17, 2, 5)
  d(shadow, x + 4, y - 15, 4, 5)
  d(edge, x + 5, y - 14, 2, 3)
  for (let i = 0; i < 3; i++) {
    const v = (3 * i + t * 4) % 9
    d(flame, x - 7 + R(Math.sin(v * 0.6)), y - 18 - R(v), 2, 2)
  }
}

function cat({ d, line }, x, y, t) {
  const up = R(2 * Math.sin(t * 1.8))
  d(shadow, x - 7, y - 9, 14, 2)
  for (const u of [-6, 4]) d(shadow, x + u, y - 7, 2, 7)
  d(shadow, x + 6, y - 23, 2, 15)
  d(shadow, x - 5, y - 19, 7, 6)
  d(shadow, x - 5, y - 21, 2, 3)
  d(shadow, x, y - 21, 2, 3)
  d(shadow, x - 4, y - 14, 8, 5)
  for (const u of [-4, -1]) d(flame, x + u, y - 17)
  line(shadow, x - 4, y - 10, x - 8, y - 12 - up, 2)
  d(shadow, x - 9, y - 16 - up, 2, 5)
}

const tenants = { lamp: lampLighter, somebody: guest, table: kettle, chair: cat }

export function windows(it, b, w, time) {
  for (const [n, one] of it.windows.entries()) {
    const {
      corner: [x, y],
      size: [wide, high],
    } = one
    const placed = one.forRing != null && w.on(it.land, one.forRing)
    const lit = n < it.shone
    if (!lit && !placed) continue
    const who = placed ? one.forRing : null
    const t = w.reduced ? 0 : time + n * 1.31
    const mid = x + (wide >> 1)
    // The first four windows have colour put in by hand. The others
    // wake in order once the traveller sits across from Maybe.
    if (who == null) {
      // Just the light through the blinds in the side streets.
      b.d('#764d62', x + 1, y + 1, wide - 1, high - 1)
      for (let v = 7 + (n % 4) * 3; v < high; v += 4) b.d('#ba705b', x + 1, y + v, wide - 2, 2)
      b.d(dark, mid, y, 2, high)
      b.d(dark, x, y + (high >> 1), wide, 2)
      b.d('#c98566', x, y + high, wide + 1)
      continue
    }
    b.d(dark, x, y, wide + 1, high + 1)
    for (let v = 1; v < high; v++) {
      const top = v < 6
      b.d(top ? '#9c5761' : lit ? '#e79667' : '#b97666', x + 1, y + v, wide - 1)
      for (let u = 1 + (v % 4); u < wide; u += 4) b.d(top ? edge : lit ? '#f6b779' : edge, x + u, y + v)
    }
    tenants[who](b, mid, y + high, t)
    b.d(shadow, x, y, wide + 1, 1)
    b.d(shadow, x, y + high, wide + 1, 2)
    b.d(lit ? lamp : edge, x - 1, y + high, wide + 3, 1)
    for (const u of [0, wide]) b.d(edge, x + u, y, 1, high)
    emit(b.ctx, mid, y + (high >> 1), lit ? 32 : 22, warm, lit ? 0.42 : 0.21)
  }
}
