import { cream, ink, peach, red } from '../../../art/brush.js'

export const brass = '#ce8365'
export const glass = '#90ecde'
export const timber = '#573449'
export const dark = '#25243e'

export function glow({ disk }, x, y, radius, tint = '#ffa452') {
  for (const scale of [1, 0.74, 0.49, 0.28]) disk(tint + '10', x, y, radius * scale)
}

export function spark({ d }, x, y, color = cream) {
  d(color, x - 1, y, 3)
  d(color, x, y - 2, 1, 5)
}

export function cable({ d }, x, y, end, high, sag) {
  for (let i = x; i <= end; i++) {
    const u = (i - x) / (end - x)
    const h = y + (high - y) * u + 4 * u * (1 - u) * sag
    d(ink, i, h, 1, 2)
    d('#bd7576', i, h)
  }
}

// A seam of shaped copper flashing shared by the beacon and observatory.
export function rim({ d }, x, y, r, color = brass) {
  d(ink, x - r - 1, y - 1, 2 * r + 3, 6)
  d(red, x - r, y, 2 * r + 1, 3)
  d(color, x - r, y, Math.round(r * 1.55), 3)
  d(peach, x - r, y, Math.round(r * 1.45))
  d(cream, x - r + 4, y, Math.round(r * 0.5))
  for (let i = -r + 3; i < r; i += 9) d(timber, x + i, y + 2)
}

// Hold a level sill against a sloping bank. Sample the same contour as the
// player at each pixel, including the downhill edge of wide buildings.
export function foundation({ d }, ground, x, half, top) {
  const start = Math.round(top)
  for (let i = x - half; i <= x + half; i++) {
    const height = Math.round(ground(i)) - start + 1
    if (height > 0) d(i % 10 === 0 ? ink : dark, i, start, 1, height)
  }
}

// Scan horizontal runs so painted facets have hard edges on both renderers.
// Vertices are local to the object. Only cached scenery uses this brush.
export function shape({ d }, color, x, y, points) {
  let first = Infinity,
    last = -Infinity
  for (let i = 1; i < points.length; i += 2) {
    first = Math.min(first, points[i])
    last = Math.max(last, points[i])
  }
  const cuts = []
  for (let row = first; row < last; row++) {
    cuts.length = 0
    for (let i = 0, j = points.length - 2; i < points.length; j = i, i += 2) {
      const a = points[i + 1],
        z = points[j + 1]
      if (row < Math.min(a, z) || row >= Math.max(a, z)) continue
      cuts.push(Math.round(points[i] + ((points[j] - points[i]) * (row - a)) / (z - a)))
    }
    cuts.sort((a, b) => a - b)
    for (let i = 1; i < cuts.length; i += 2)
      d(color, x + cuts[i - 1], y + row, cuts[i] - cuts[i - 1] + 1)
  }
}
