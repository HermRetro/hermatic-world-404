import { emit } from '../../lighting/lights.js'
import { star } from '../../interiors/details.js'
import { ink, plum, violet, peach, rose, cream } from '../../brush.js'

export const ice = '#d8eff6',
  blue = '#8eaad5',
  brass = '#d88458',
  mint = '#7de2cb'
const wood = '#67394d'

// Stone courses continue under the snow, even on the steep side of a bank.
export function plinth({ d }, x, y, r) {
  d(ink, x - r, y, 2 * r + 1, 64)
  for (let j = 0; j < 8; j++) {
    for (let i = -r + 1; i < r; i += 16) {
      const a = i - (j % 2) * 7,
        u = Math.max(a, 1 - r),
        w = Math.min(15 + a, r) - u
      const shade = (j + i) % 3 === 0
      d(shade ? '#443954' : plum, x + u, y + 8 * j, w, 7)
      d(shade ? '#77536a' : violet, x + u, y + 8 * j, w, 2)
      if (w > 6) d('#302941', x + u + 3, y + 8 * j + 4, 3)
    }
  }
  sill(d, x, y, r + 1)
}

export function sill(d, x, y, r) {
  d(ink, x - r, y - 2, 2 * r + 1, 7)
  d(wood, x - r + 1, y, 2 * r - 1, 3)
  d(rose, x - r + 1, y - 1, 2 * r - 1, 2)
  d(peach, x - r + 2, y - 1, r + 2)
  for (let i = 3; i < r * 2; i += 11) d(ink, x - r + i, y + 1, 2, 2)
}

export function beam({ d }, x, y, h) {
  d(ink, x - 3, y, 7, h)
  d(wood, x - 2, y + 1, 4, h - 2)
  d(rose, x - 2, y + 1, 1, h - 2)
  for (const v of [y + 4, y + h - 9]) {
    d(ink, x - 4, v, 9, 5)
    d(brass, x - 3, v + 1, 6, 2)
    d(peach, x - 3, v + 1, 2)
  }
}

export function windowPane({ d, disk }, x, y, night, r = 7, h = 20) {
  const light = night ? peach : '#a3bacd'
  disk(ink, x, y - h, r + 2)
  d(ink, x - r - 2, y - h, r * 2 + 5, h)
  disk(light, x, y - h, r - 1)
  d(light, x - r + 1, y - h, 2 * r - 1, h - 2)
  d(night ? cream : ice, x - r + 2, y - h, r - 2, h - 6)
  d(night ? brass : '#637ca8', x + 2, y - h + 1, r - 3, h - 4)
  d(wood, x, y - h - r + 1, 2, h + r)
  d(wood, x - r, y - h + 3, r * 2, 2)
  d(ink, x - r - 4, y, 2 * r + 9, 4)
  d(blue, x - r - 3, y, 2 * r + 6, 2)
  d(ice, x - r - 3, y, 2 * r)
}

export function flue({ d }, x, y, h = 39) {
  d(ink, x - 7, y, 15, h)
  for (let i = 0; i < h - 5; i += 6) {
    d('#934957', x - 5, y + i, 10, 5)
    d(rose, x - 5, y + i, 4, 5)
    d(wood, x - 4 + (i % 5), y + i, 1, 5)
  }
  d(ink, x - 10, y - 2, 21, 8)
  d(brass, x - 8, y, 15, 3)
  d(ice, x - 8, y - 1, 11)
}

export function steam({ disk, d }, x, y, t, small = false) {
  for (let i = 0; i < 5; i++) {
    const k = (t * 0.47 + i * 0.2) % 1,
      u = x + Math.sin(t * 3 - k * 5) * k * 10 + k * k * 16,
      v = y - k * (small ? 24 : 47)
    if (small) d('#fff4d4aa', u, v, 2, 3)
    else disk(k > 0.72 ? '#ebdff338' : '#ebdff373', u, v, 2 + 5 * k, 2 + 3 * k)
  }
}

// A shallow hipped roof with staggered slates and a fringe of icicles.
export function eaves({ d }, x, y, r, h, tile = '#8e4359') {
  for (let j = 0; j < h; j++) {
    const w = r - Math.round((h - j) * 0.57),
      a = y - h + j
    d(ink, x - w - 3, a - 2, 2 * w + 7, 5)
    d(tile, x - w, a - 2, 2 * w + 1)
    if (j % 6 === 5) d('#532f50', x - w, a - 2, 2 * w + 1)
    else {
      for (let i = 6 * (Math.floor(j / 6) % 2) - r; i < w; i += 12)
        if (i > -w) {
          d('#4d314b', x + i, a - 2)
          if (j % 6 === 4) d('#ffffff35', x + i + 1, a - 2, Math.min(w - i, 8))
        }
    }
    d(blue, x - w - 2, a - 2, 4)
    d(ice, x - w - 2, a - 2, 2)
    d(blue, x + w - 1, a - 2, 4)
  }
  d(ice, x - r + Math.round(h * 0.57) - 1, y - h - 3, 2 * r - 2 * Math.round(h * 0.57) + 2, 3)
  sill(d, x, y, r + 2)
  for (let j = -r; j <= r; j++) {
    const n = Math.round(3 + Math.sin(j * 0.18) + Math.sin(j * 0.71))
    d(blue, x + j, y - 2, 1, n)
    d(ice, x + j, y - 2, 1, Math.max(1, n - 2))
    if (j % 13 === 2 || j % 17 === -4) {
      d(blue, x + j, y, 2, 5 + Math.abs(j % 7))
      d(ice, x + j, y, 1, 8 + Math.abs(j % 7))
    }
  }
}

export function gable({ d, line }, x, y, r, h, paint) {
  for (let j = -r; j <= r; j++) {
    const rise = Math.round(((r - Math.abs(j)) * h) / r)
    d(ink, x + j, y - rise - 7, 1, rise + 9)
    if (rise > 3) d(paint, x + j, y - rise + 1, 1, rise)
    d('#733a54', x + j, y - rise - 4, 1, 4)
    d(j < 0 ? ice : blue, x + j, y - rise - 6, 1, 3)
  }
  for (const s of [-1, 1]) line(rose, x + s * (r - 6), y, x, y - h + 7, 2)
  sill(d, x, y, r - 2)
}

export function lodge(b, f, x, y, r, levels, color, roof) {
  const { d, line } = b,
    top = y - levels * 41
  plinth(b, x, y, r)
  d(ink, x - r, top, r * 2 + 1, y - top)
  for (let j = 0; j < levels; j++) {
    const a = top + j * 41
    d(color, x - r + 2, a, 2 * r - 3, 39)
    for (let k = 5; k < 39; k += 6) d('#23213e52', x - r + 2, a + k, 2 * r - 3)
    for (const s of [-1, 1]) {
      const u = x + s * (r - 3)
      line(ink, u - 2, a + 25, u - s * 21 - 2, a, 5)
      line(rose, u - 1, a + 23, u - s * 21 - 1, a, 1)
      beam(b, u, a, 42)
      if (j === 0) windowPane(b, x + s * Math.round(r * 0.52), a + 33, f.night)
    }
    d('#1715326b', x - r, a, 2 * r + 1, 7)
    sill(d, x, a + 40, r + 1)
  }
  eaves(b, x, top, r + 5, 20, roof)
}

export function fence(b, f, start, end) {
  for (let x = start; x <= end; x++) {
    const y = f.ground(x)
    for (const h of [8, 17]) {
      b.d(ink, x, y - h, 1, 5)
      b.d('#885469', x, y - h + 1, 1, 2)
      if (h === 17) b.d(blue, x, y - h)
    }
    if ((x - start) % 20 === 0) {
      beam(b, x, y - 22, 25)
      b.d(ice, x - 3, y - 23, 6, 2)
    }
  }
}

// Anchors follow the fence at each end. Only the flags and glass pendants move.
export function garland(b, f, x, r, stars) {
  const { d, line, disk } = b,
    left = x - r,
    right = x + r
  if (left - 30 > f.right || right + 30 < f.left) return
  const a = f.ground(left) - 97,
    z = f.ground(right) - 112
  if (f.bottom < Math.min(a, z) - 9 || f.top > Math.max(a, z) + 122) return
  function height(u) {
    const p = (u - left) / (2 * r)
    return Math.round(a + (z - a) * p + 68 * p * (1 - p))
  }
  if (f.layer === 'land') {
    for (const u of [left, right]) {
      const v = height(u)
      beam(b, u, v, f.ground(u) - v + 8)
      disk(ink, u, v - 3, 6)
      disk(brass, u, v - 3, 4)
      d(ice, u - 4, v - 8, 8, 2)
      d(peach, u - 2, v - 5, 2, 2)
    }
    for (let u = left; u <= right; u++) {
      d(ink, u, height(u), 1, 3)
      d(rose, u, height(u), 1, 1)
    }
    return
  }
  for (let i = -2; i <= 2; i++) {
    const u = x + i * Math.floor(r * 0.38),
      v = height(u) + 2
    const gust = Math.round(2 * Math.sin(f.t * 3 + i))
    if (stars) {
      const end = v + (i % 2 === 0 ? 15 : 8)
      line(ink, u, v, u + gust, end)
      for (let j = -8; j <= 8; j++) {
        const w = 8 - Math.abs(j)
        d(ink, u + gust - w, end + j, 2 * w + 1)
        if (w > 0) d(f.night ? peach : '#7694c1', u + gust - w + 1, end + j, 2 * w - 1)
      }
      star(b, u + gust, end, 4, f.night ? cream : ice)
      if (f.night) emit(b.ctx, u + gust, end, 29, undefined, 0.56)
    } else {
      for (let j = 0; j < 15; j++) {
        const w = 6 - Math.floor(j * 0.4)
        const tip = u + Math.round((gust * j) / 15)
        d(ink, tip - w - 1, v + j, 2 * w + 3)
        d(i % 2 ? cream : '#ca514d', tip - w, v + j, 2 * w + 1)
        d(i % 2 ? peach : '#f99468', tip - w, v + j, 2)
      }
    }
  }
}
