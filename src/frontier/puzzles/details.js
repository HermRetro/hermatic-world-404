import { cream, ink, peach, red } from '../../art/brush.js'

export const bronze = '#9f5b4e',
  brass = '#f2a45d',
  glint = '#adfff1',
  blue = '#34557b'

export function trim({ d }, x, y, r) {
  d(ink, x - r - 1, y - 1, 2 * r + 3, 6)
  d(red, x - r, y, 2 * r + 1, 4)
  d(brass, x - r, y, 2 * r - 3, 2)
  d(cream, x - r + 2, y, r)
  for (const a of [x - r + 1, x + r - 2]) d(peach, a, y + 2, 2)
}

// The same dark socket and four-point flare mark progress in all eight landscapes.
export function star({ d }, x, y, on, t, night) {
  if (on) {
    const halo = night ? '#ffcb6244' : '#fff39233'
    d(halo, x - 7, y - 4, 15, 9)
    d(halo, x - 4, y - 7, 9, 15)
  }
  d(ink, x - 6, y - 1, 13, 3)
  d(ink, x - 1, y - 7, 3, 15)
  d(ink, x - 3, y - 3, 7, 7)
  const c = on ? cream : peach
  d(c, x - 5, y, 11)
  d(c, x, y - 6, 1, 13)
  d(c, x - 2, y - 2, 5, 5)
  d(on ? '#ffffff' : ink, x - 1, y - 1, 3, 3)
  if (!on) return
  for (let j = 0; j < 3; j++) {
    const angle = t * 1.1 + j * 2.1
    d(cream, x + Math.cos(angle) * 9, y + Math.sin(angle) * 9, 2, 2)
  }
}

export function arrows({ d }, x, y, r, on) {
  for (let j = 0; j < 5; j++) {
    d(ink, x - r + j - 1, y + j - 5, 3, 11 - j * 2)
    d(ink, x + r - j - 1, y + j - 5, 3, 11 - j * 2)
  }
  for (let j = 0; j < 5; j++) {
    d(on ? glint : cream, x - r + j, y + j - 4, 1, 9 - j * 2)
    d(on ? glint : cream, x + r - j, y + j - 4, 1, 9 - j * 2)
  }
}

// A dotted chart above the central instrument, drawn once the last socket lights.
export function constellation({ d }, x, y, stars, t) {
  for (let j = 2; j < stars.length; j += 2) {
    const a = stars[j - 2],
      b = stars[j - 1],
      dx = stars[j] - a,
      dy = stars[j + 1] - b
    const steps = Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)) / 3)
    for (let k = 1; k < steps; k++) {
      const u = x + a + (dx * k) / steps
      const v = y + b + (dy * k) / steps
      d('#332d5599', u, v + 1, 2)
      d('#feebaeed', u, v, 2)
    }
  }
  for (let j = 0; j < stars.length; j += 2) {
    const u = x + stars[j],
      v = y + stars[j + 1]
    const r = Math.sin(t * 2 + j) > 0.5 ? 3 : 2
    d('#332d55af', u - 2, v - 2, 5, 5)
    d('#332d55af', u - r - 1, v - 1, r * 2 + 3, 3)
    d('#332d55af', u - 1, v - r - 2, 3, 2 * r + 5)
    d(peach, u - r, v, r * 2 + 1)
    d(cream, u, v - r - 1, 1, 2 * r + 3)
    d('#ffffff', u - 1, v - 1, 3, 3)
  }
}
