import { ink, plum, violet, rose, peach } from '../../../art/brush.js'

export const timber = '#754151',
  brass = '#df8454',
  mint = '#96f4dd',
  sea = '#358b98'
export const S = Math.sin,
  R = Math.round

// The sill is set into the high bank. Carry the foot past the low bank,
// even where several courses are exposed by a change of grade.
export function sill(f, x, w) {
  return Math.min(f.ground(x - w), f.ground(x), f.ground(x + w)) - 3
}

export function base({ d }, f, x, y, w) {
  let bottom = y
  for (let u = x - w; u <= x + w; u++) bottom = Math.max(bottom, f.ground(u))
  const left = x - w,
    width = w * 2 + 1
  d(ink, left, y, width, bottom - y + 4)
  for (let j = y + 1; j <= bottom + 2; j += 6) {
    d(plum, left + 1, j, width - 2, 5)
    d(violet, left + 1, j, width - 2)
    for (let u = left + ((j - y) % 12) + 2; u < x + w; u += 12) {
      d(ink, u, j, 1, 5)
      d('#645672', u + 1, j + 1, 1, 3)
    }
  }
  beam(d, left - 1, y - 3, width + 2)
}

export function beam(d, x, y, w) {
  d(ink, x, y, w, 5)
  d(timber, x + 1, y + 1, w - 2, 2)
  d(rose, x + 1, y + 1, w - 2)
  d(peach, x + 2, y + 1, Math.floor(w * 0.38))
  for (let u = x + 3; u < x + w - 2; u += 13) d(ink, u, y + 2)
}

export function post(d, x, top, bottom) {
  d(ink, x - 3, top, 7, bottom - top + 2)
  d(timber, x - 2, top, 4, bottom - top)
  d(rose, x - 2, top, 1, bottom - top)
  for (const y of [top + 3, bottom - 6]) {
    d('#26233f', x - 3, y, 7, 4)
    d(brass, x - 3, y, 6)
    d(peach, x - 2, y, 2)
  }
}

export function leaves({ d, line }, x, y, n) {
  for (let i = -n; i <= n; i++) {
    const a = x + i * 4,
      v = y - 6 - R(5 * Math.abs(S(a * 3)))
    line('#35626a', x + i, y, a, v, 2)
    d('#5ca483', a - 1, v, 4, 3)
    d('#a0cb92', a - 1, v, 3)
  }
}
