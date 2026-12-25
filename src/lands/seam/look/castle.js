import { colOf, rowOf } from '../place.js'
import { ink, plaster } from './tones.js'

// What makes an ornament out of four walls of plaster: windows, battlements, a flag on a toothpick.
const R = Math.round
const [low, shade, face, light] = plaster
const tall = 41

// Half as wide as the opening is so many pixels below its point: two arcs that lean on each other.
const half = (v, wide) =>
  v >= tall ? wide / 2 : Math.max(0, Math.sqrt(wide * wide - (tall - v) * (tall - v)) - wide / 2)

/** Pointed windows through which one sees the sea outside, also while the castle is dry. `[c0, r0, c1, r1]` */
export function pointed(list) {
  function pass(b, s, k, { page }) {
    if (page !== 'wet' || s.flags & k.solid) return
    const [c, r] = [colOf(s.x), rowOf(s.y)]
    const one = list.find(([c0, r0, c1, r1]) => c >= c0 && c <= c1 && r >= r0 && r <= r1)
    if (!one) return
    const [c0, r0, c1, r1] = one
    const wide = (c1 - c0 + 1) * 16
    const middle = s.x - 8 + (c0 - c) * 16 + wide / 2
    const from = s.x - 8
    // Only what lies in this square of a strip that may go over several.
    const strip = (tone, x, y, w) => {
      const a = Math.max(from, x)
      const e = Math.min(from + 16, x + w)
      if (e > a) b.d(tone, a, y, e - a, 1)
    }
    for (let n = 0; n < 16; n++) {
      const y = s.y + n
      const v = (r - r0) * 16 + n
      const w = R(half(v, wide))
      strip('#36435f', middle - wide / 2, y, wide / 2 - w)
      strip('#36435f', middle + w, y, wide / 2 - w)
      if (w < 1) continue
      // The water before it, and the moulding: lit on the side of the lamp.
      strip('#17405a99', middle - w, y, w * 2)
      strip(face, middle - w, y, 3)
      strip(shade, middle - w + 3, y, 2)
      strip(shade, middle + w - 4, y, 3)
      strip(low, middle + w - 1, y, 1)
      if (v > 14) strip(shade, middle - 1, y, 2)
      if (v === tall || v === tall + 1) strip(v === tall ? face : low, middle - w, y, w * 2)
    }
    if (r === r1) {
      strip(light, from, s.y + 12, 16)
      b.d(face, from, s.y + 13, 16, 3)
    }
  }
  pass.along = 2
  pass.across = 1
  return pass
}

/** Teeth along the top of a wall. They stand a little further back than she does. `[c0, c1, row]` */
export function battlements(list) {
  function pass(b, s, k, { page }) {
    if (page !== 'wet' || s.flags & k.solid) return
    const c = colOf(s.x)
    if (!list.some(([c0, c1, row]) => row === rowOf(s.y) && c >= c0 && c <= c1)) return
    const [x, y] = [s.x - 5, s.y + 5]
    b.d(ink, x - 1, y - 1, 12, 12)
    b.d(shade, x, y, 10, 11)
    b.d(face, x, y, 10, 2)
    b.d(face, x, y, 2, 11)
    b.d(low, x + 8, y + 2, 2, 9)
  }
  pass.along = 1
  pass.across = 1
  return pass
}

/** A paper flag on a toothpick, stuck into the roof at a column whose top is `row`. */
export function toothpick(col, row) {
  function pass(b, s, k, { page }) {
    if (page !== 'wet' || colOf(s.x) !== col || rowOf(s.y) !== row - 1) return
    const [x, y] = [s.x, s.y + 16]
    b.d(ink, x - 2, y - 58, 5, 58)
    b.d('#c79a5e', x - 1, y - 58, 3, 58)
    b.d('#e6ddb8', x - 1, y - 58, 1, 58)
    b.d('#e6ddb8', x, y - 61, 1, 3)
    // It hangs a little, and somebody has sewn its hem.
    for (let u = 0; u < 34; u++) {
      const sag = R(2 * Math.sin(u * 0.2) + u * 0.09)
      const deep = R(20 - Math.max(0, u - 24) * -0.1 - Math.abs(u - 17) * 0.05)
      const notch = u > 24 ? R((u - 24) * 0.9) : 0
      const top = y - 56 + sag
      const rows = notch
        ? [
            [top, deep / 2 - notch],
            [top + deep / 2 + notch, deep / 2 - notch],
          ]
        : [[top, deep]]
      for (const [v, h] of rows) {
        if (h <= 0) continue
        b.d(ink, x + 2 + u, v - 1, 1, h + 2)
        b.d(u % 11 > 7 ? '#8d4a5f' : '#a4566a', x + 2 + u, v, 1, h)
      }
      if (u % 4 < 2 && u < 25) b.d('#ffc4a8', x + 2 + u, top + 2, 1, 1)
    }
  }
  pass.along = 3
  pass.across = 4
  return pass
}
