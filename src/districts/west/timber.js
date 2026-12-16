import { cream, ink, peach, plum, rose, violet } from '../../brush.js'

export const bark = '#542f43',
  cedar = '#945052',
  gold = '#e99755',
  fir = '#234354',
  leaf = '#458575',
  mint = '#93d594'

export function rail({ d }, x, y, w) {
  d(ink, x - 1, y - 1, w + 2, 7)
  d(bark, x, y, w, 4)
  d(cedar, x, y, w, 3)
  d('#ec9969', x, y, w)
  for (let a = 3; a < w - 2; a += 17) d(ink, x + a, y + 2, 2, 2)
}

export function post({ d }, x, top, bottom) {
  d(ink, x - 4, top - 1, 9, bottom - top + 1)
  d(bark, x - 3, top, 6, bottom - top)
  d(cedar, x - 3, top, 3, bottom - top)
  d('#dc8161', x - 3, top, 1, bottom - top)
  for (const y of [top + 5, top + 8]) {
    d(ink, x - 4, y, 9, 3)
    d(rose, x - 4, y, 8)
  }
}

export function footing(b, f, x, y, radius) {
  const { d } = b
  // Draw through the entire slope. The page's contour cut exposes the stonework downhill.
  const left = x - radius,
    right = x + radius
  let bottom = y + 1
  for (let a = left; a <= right; a++) bottom = Math.max(bottom, f.ground(a) + 1)
  d(ink, left, y, radius * 2 + 1, bottom - y)
  for (let j = y; j < bottom; j += 7) {
    for (let a = left + 1; a < right - 1; a += 13) {
      const w = Math.min(12, right - a)
      d(plum, a, j, w, 6)
      d(violet, a, j, w, 2)
      d('#ae756b', a, j, 3)
    }
  }
  rail(b, left, y - 4, radius * 2 + 1)
}

export function cabin(b, f, x, y, radius, height) {
  const { d, line } = b
  const top = y - height,
    left = x - radius,
    w = radius * 2 + 1
  d('#2a2139', left, top, w, height)
  for (let j = top; j < y; j += 6) {
    d(bark, left, j, w, 5)
    d('#794052', left, j, w, 2)
    const a = left + (Math.abs(j * 7) % (w - 20))
    d(cedar, a, j, 12)
    d('#412539', a + 6, j + 3, 5)
  }
  footing(b, f, x, y, radius + 3)
  for (const side of [-1, 1]) {
    const a = x + side * (radius - 3)
    post(b, a, top, y - 1)
    line(ink, a - side * 2, top + 19, a - side * 17, top + 4, 5)
    line(cedar, a - side * 2, top + 19, a - side * 17, top + 4, 3)
    line(rose, a - side * 2, top + 18, a - side * 17, top + 3)
  }
  rail(b, left - 4, top, w + 8)
}

export const spruce = ['#193046', '#255263', '#387576', '#6fb596', '#aada91']
export const copper = ['#45223d', '#773451', '#af5053', '#ec805c', '#ffbd74']

// Courses of overlapping shakes widen towards the eaves. The ridge and
// scalloped skirt follow the same concave profile as the edges of the roof.
export function roof(b, x, y, radius, rise, colors = spruce, ridge = 3) {
  const { d, line } = b
  const edge = (u) => Math.round(ridge + (radius - ridge) * (0.47 * u + 0.53 * u * u))
  for (let j = 0; j <= rise; j++) {
    const w = edge(j / rise)
    d(ink, x - w - 2, y - rise + j - 2, w * 2 + 5, 6)
  }
  for (let j = rise; j >= 0; j -= 6) {
    const w = edge(j / rise)
    for (let i = -w; i <= w; i++) {
      const column = Math.floor((i + Math.floor(j / 2)) / 9)
      const u = i + Math.floor(j / 2) - column * 9
      const z = y - rise + j - (u === 0 || u === 8 ? 1 : 0)
      const light = i < -w * 0.29 || (column * 5 + j) % 7 === 0
      d(colors[0], x + i, z - 4, 1, 7)
      d(colors[light ? 2 : 1], x + i, z - 4, 1, 5)
      if (u !== 0) d(colors[light ? 3 : 2], x + i, z)
      if (u === 2) d(colors[light ? 3 : 2], x + i, z - 3, 1, 2)
    }
  }
  for (const side of [-1, 1]) {
    for (let j = 0; j < rise; j++) {
      const a = x + side * edge(j / rise),
        v = y - rise + j
      line(colors[3], a - 1, v, x + side * edge((j + 1) / rise) - 1, v + 1, 3)
      d(colors[side === -1 ? 4 : 2], a - 1, v, 2)
    }
    d(ink, x + side * radius - 2, y - 4, 5, 5)
    d(colors[4], x + side * radius - 1, y - 3, 3, 3)
  }
  rail(b, x - ridge - 3, y - rise - 5, ridge * 2 + 7)
}

export function windowPane(b, f, x, y, r = 11) {
  const { d, disk } = b
  disk(ink, x, y, r + 3)
  disk(rose, x, y, r + 1)
  disk(bark, x, y + 1, r)
  disk(f.night ? gold : '#3d6370', x, y, r - 1)
  disk(f.night ? cream : '#82bab0', x - 1, y - 2, r - 4)
  d(ink, x - r, y - 1, 2 * r + 1, 2)
  d(ink, x - 1, y - r, 2, 2 * r)
  d(cream, x - 4, y - 5, 2, 2)
  d(peach, x - 6, y + r + 1, 13)
}

export function flue({ d }, x, top, height) {
  d(ink, x - 6, top, 13, height)
  for (let j = 0; j < height; j += 5) {
    d(cedar, x - 5, top + j, 10, 4)
    d(rose, x - 5, top + j, 3, 4)
    d(bark, x + (j % 2 ? 2 : -2), top + j, 1, 4)
  }
  d(ink, x - 8, top - 3, 17, 6)
  d(violet, x - 7, top - 2, 15, 3)
  d(peach, x - 6, top - 2, 11)
}

export function steam({ disk }, x, y, t) {
  for (let i = 0; i < 6; i++) {
    const u = (t * 0.29 + i / 6) % 1
    disk('#ffedd32b', x + Math.sin(u * 5 + t) * u * 9 + 17 * u, y - u * 50, 2 + u * 8, 2 + u * 6)
  }
}

export function lantern({ d, disk }, x, y, lit, color = gold) {
  if (lit) {
    disk('#ffa84814', x, y, 15)
    disk('#ffb74829', x, y, 8)
  }
  disk(ink, x, y, 5, 7)
  disk(lit ? color : violet, x, y, 4, 6)
  d(lit ? cream : '#907989', x - 2, y - 4, 4, 9)
  for (const j of [-6, 5]) d(bark, x - 3, y + j, 7, 2)
  d(lit ? peach : rose, x, y + 7, 1, 4)
}
