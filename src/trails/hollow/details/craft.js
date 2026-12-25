import { ink, rose, peach, cream } from '../../../art/brush.js'

// Scan the two rims together so the centre stays transparent over the scenery.
export function rim({ d }, x, y, radius, color, thickness = 1, height = radius) {
  for (let j = -height; j <= height; j++) {
    const w = Math.round(radius * Math.sqrt(1 - (j / height) ** 2))
    const inner = Math.max(0, height - thickness)
    const cut =
      Math.abs(j) >= inner ? 0 : Math.round((radius - thickness) * Math.sqrt(1 - (j / inner) ** 2))
    if (cut === 0) d(color, x - w, y + j, w * 2 + 1)
    else {
      d(color, x - w, y + j, w - cut + 1)
      d(color, x + cut, y + j, w - cut + 1)
    }
  }
}

export function tiles({ d, rnd }, { left, right, y }, [shade, face, edge], size = 23) {
  d(ink, left, y, right - left + 1, 16)
  for (let x = left; x <= right; x += size) {
    const w = Math.min(size - 1, right - x + 1)
    d(shade, x, y + 1, w, 12)
    d(face, x, y + 2, w, 6)
    d(edge, x, y, w, 2)
    if (w < 10) continue
    d(cream, x + 1, y, 3 + rnd() * 5)
    d(shade, x + 6, y + 5, 3 + rnd() * (w - 9))
    d(ink, x + 2, y + 4, 2, 2)
    d(edge, x + 2, y + 6, 2)
    d(face, x + w - 5, y + 10, 4)
  }
}

export function pier({ d, line }, x, y, base, shade, face, trim) {
  for (const s of [-1, 1]) {
    line(ink, x - 4, y + 42, x - 4 + s * 37, y + 8, 9)
    line(face, x - 2, y + 42, x - 2 + s * 37, y + 8, 4)
  }
  d(ink, x - 11, y, 23, base - y)
  d(shade, x - 9, y, 18, base - y)
  d(face, x - 8, y, 5, base - y)
  d(face, x + 5, y, 1, base - y)
  for (const a of [y + 16, y + 26, base - 18, base - 9]) {
    d(ink, x - 14, a, 29, 8)
    d(face, x - 13, a + 1, 27, 5)
    d(shade, x, a + 2, 12, 4)
    d(trim, x - 12, a + 1, 21)
    d(trim, x - 9, a + 3, 2, 2)
  }
}

export function pipe({ d }, x, y, length, vertical = false) {
  function strip(c, a, offset, w, h) {
    if (vertical) d(c, x + offset, y + a, h, w)
    else d(c, x + a, y + offset, w, h)
  }
  strip(ink, 0, -6, length, 13)
  strip('#763c4a', 0, -4, length, 9)
  strip('#b86550', 0, -3, length, 5)
  strip('#f2ab69', 0, -2, length, 1)
  for (let i = 3; i < length - 6; i += 42) {
    strip(ink, i, -8, 7, 17)
    strip(rose, i + 1, -7, 4, 14)
    strip(peach, i + 1, -5, 4, 3)
    strip('#694052', i + 1, 3, 4, 3)
  }
}

// Rims, bearings and the static housing are painted once. Only the paddles
// and their spokes turn, with a shorter span for distant mechanisms.
export function flywheel(b, x, y, r) {
  const { disk, d } = b
  disk(ink, x, y, r + 4)
  disk('#47334a', x, y, r + 1)
  disk('#271e38', x, y, r - 7)
  rim(b, x, y, r, '#bd6452', 5)
  rim(b, x, y - 1, r, peach)
  rim(b, x, y, r - 8, '#704055', 2)
  for (let i = 0; i < 24; i++) {
    const a = (Math.PI * i) / 12
    d(ink, x - 1 + Math.cos(a) * (r - 3), y - 1 + Math.sin(a) * (r - 3), 3, 3)
    d(rose, x + Math.cos(a) * (r - 3), y + Math.sin(a) * (r - 3))
  }
}
export function paddles({ d, line, disk }, x, y, r, angle, color) {
  for (let i = 0; i < 8; i++) {
    const a = angle + (i * Math.PI) / 4
    const u = x + (r - 9) * Math.cos(a),
      v = y + (r - 9) * Math.sin(a)
    line('#96504b', x - 2, y - 2, u - 2, v - 2, 5)
    line('#eea567', x, y - 1, u, v - 1)
    d('#6d3a47', u - 4, v - 4, 9, 9)
    d(color, u - 3, v - 3, 7, 5)
    d(cream, u - 3, v - 3, 4)
  }
  disk(ink, x, y, 11)
  disk(rose, x, y, 9)
  disk(ink, x, y, 6)
  disk(color, x, y, 4)
  d(cream, x - 2, y - 2, 3, 2)
}

export function fish({ d }, x, y, dir, t, back, belly) {
  const flick = Math.round(2 * Math.sin(t * 8))
  d(ink, x - 7, y - 2, 15, 5)
  d(back, x - 5, y - 3, 10, 6)
  d(back, x - 6, y - 1, 13, 3)
  d(back, x - 9 * dir - 2, y - 3 + flick, 4, 7)
  d(back, x - 7 * dir - 1, y - 1, 3, 3)
  d(belly, x - 4, y + 1, 9, 2)
  d(belly, x - 2 * dir, y - 3, 2, 4)
  d(ink, x + 4 * dir - 1, y - 1, 2, 2)
  d(cream, x + 4 * dir, y - 1)
}
