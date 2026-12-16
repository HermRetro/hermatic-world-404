import { ink, plum, violet, rose, peach, cream } from '../../brush.js'

export const timber = '#754151',
  brass = '#df8454',
  mint = '#96f4dd',
  sea = '#358b98',
  dusk = '#26233f'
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
    d(dusk, x - 3, y, 7, 4)
    d(brass, x - 3, y, 6)
    d(peach, x - 2, y, 2)
  }
}

export function lamp({ disk, d }, x, y, c = peach) {
  disk(c + '1a', x, y, 12)
  disk(c + '29', x, y, 7)
  d(ink, x - 3, y - 5, 7, 11)
  d(ink, x - 4, y - 3, 9, 6)
  d(brass, x - 2, y - 4, 5, 9)
  d(c, x - 3, y - 3, 7, 6)
  d(cream, x - 2, y - 2, 3, 4)
  d('#fffdef', x - 2, y - 2)
  d(rose, x, y + 6, 1, 3)
  d(peach, x - 1, y + 8, 3)
}

export function windowPane({ d, disk }, f, x, y, w = 6) {
  const light = f.night ? peach : '#b8665b'
  disk(ink, x, y - 13, w + 2, w + 2)
  d(ink, x - w - 2, y - 13, w * 2 + 5, 14)
  disk(light, x, y - 13, w, w)
  d(light, x - w, y - 13, w * 2 + 1, 12)
  for (let i = -w + 1; i < w; i += 3) d(f.night ? cream : brass, x + i, y - 13, 1, 11)
  d(plum, x, y - 13 - w, 1, 13 + w)
  d(dusk, x - w, y - 11, 2 * w + 1, 2)
  d(dusk, x - w, y - 5, 2 * w + 1)
  beam(d, x - w - 3, y, w * 2 + 7)
  if (f.night) disk('#ffb5621c', x, y - 8, w + 11, w + 14)
}

export function tiles({ d }, x, y, w, h, cold = false) {
  const face = cold ? '#376382' : '#9d4555',
    edge = cold ? '#6db6b5' : '#ee9660'
  for (let i = h; i >= 0; i--) {
    const r = w - R(((w - 6) * i) / h),
      v = y - i
    d(ink, x - r - 2, v - 2, 2 * r + 5, 5)
  }
  for (let i = h; i >= 0; i--) {
    const r = w - R(((w - 6) * i) / h),
      v = y - i
    d(face, x - r, v, 2 * r + 1, 2)
    d(cold ? '#244361' : '#642f48', x + R(r * 0.44), v, Math.ceil(r * 0.56) + 1, 2)
    if (i % 4 === 0) d(cold ? '#4c8e9f' : '#cf6861', x - r, v, r + R(r * 0.45))
    for (let u = x - r + (i % 8 < 4 ? 3 : 8); u < x + r; u += 10) d(dusk, u, v)
    d(edge, x - r, v, 3)
    d(edge, x + r - 1, v, 2)
  }
  beam(d, x - w - 3, y + 2, 2 * w + 7)
  beam(d, x - 9, y - h - 4, 19)
}

export function jar({ d, disk }, x, y, c) {
  d(ink, x - 2, y - 10, 5, 9)
  disk(ink, x, y - 4, 4, 4)
  disk(c, x, y - 4, 3)
  d(c, x - 1, y - 9, 3, 5)
  d(peach, x - 1, y - 10, 3)
  d(cream, x - 2, y - 6, 1, 3)
  d(plum, x - 2, y - 2, 5)
}

export function leaves({ d, line }, x, y, n, bloom = false) {
  for (let i = -n; i <= n; i++) {
    const a = x + i * 4,
      v = y - 6 - R(5 * Math.abs(S(a * 3)))
    line('#35626a', x + i, y, a, v, 2)
    d('#5ca483', a - 1, v, 4, 3)
    d('#a0cb92', a - 1, v, 3)
    if (bloom && i % 2 === 0) {
      d('#dd6072', a, v - 3, 3, 4)
      d(peach, a, v - 3, 2)
    }
  }
}

export function steam({ d }, x, y, t, c = '#fee2ba80') {
  for (let i = 0; i < 9; i++) {
    const q = (t * 0.46 + i / 9) % 1
    d(c, x + S(q * 9 + (i % 3)) * 4 + q * 6, y - q * 28, 2 + R(q * 3), 2)
  }
}

export function glint({ d }, x, y, t, c = cream) {
  const r = 1 + R(1.4 + 1.4 * S(t * 3 + x))
  d(c, x - r, y, r * 2 + 1)
  d(c, x, y - r - 1, 1, r * 2 + 3)
  d('#ffffff', x, y)
}

export function notes({ d }, x, y, t) {
  for (let j = 0; j < 3; j++) {
    const a = (t * 0.39 + j / 3) % 1,
      u = x + R(S(a * 7) * 5 + a * 12),
      v = y - R(a * 26)
    const c = j === 1 ? peach : mint
    d(c, u, v, 3, 2)
    d(c, u + 2, v - 4, 1, 5)
    d(c, u + 3, v - 4, 2)
  }
}
