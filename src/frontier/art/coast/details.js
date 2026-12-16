import { cream, ink, peach, red, rose } from '../../../brush.js'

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

export function cable({ d }, x, y, end, high, sag, flags = false) {
  for (let i = x; i <= end; i++) {
    const u = (i - x) / (end - x)
    const h = y + (high - y) * u + 4 * u * (1 - u) * sag
    d(ink, i, h, 1, 2)
    d('#bd7576', i, h)
    if (flags && i - x > 5 && end - i > 5 && (i - x) % 13 === 0) {
      const dye = [red, '#4d8992', '#dd8c63', '#c96662'][((i - x) / 13) % 4]
      for (let j = 0; j < 7; j++) d(dye, i - 3 + Math.floor(j / 2), h + 1 + j, 7 - j)
      d(peach, i - 3, h + 1, 6)
    }
  }
}

export function panes(b, x, y, w, h, on) {
  const { d } = b
  d(ink, x - 2, y - 2, w + 4, h + 5)
  d(rose, x - 1, y - 1, w + 2, h + 2)
  d(on ? '#e88657' : '#374161', x, y, w, h)
  d(on ? peach : '#5b6381', x, y, w, h * 0.69)
  d(on ? cream : '#8991a7', x, y, w, 2)
  d(timber, x + w / 2, y, 1, h)
  d(timber, x, y + h * 0.43, w)
  d(red, x - 3, y + h + 1, w + 6, 2)
  d(peach, x - 3, y + h + 1, w + 6)
  if (on) glow(b, x + w / 2, y + h / 2, w * 1.5)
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

const smoke = ['#ffe8cb48', '#ffe8cb36', '#ffe8cb24', '#ffe8cb16', '#ffe8cb09']
const mist = ['#c5bceb30', '#c5bceb24', '#c5bceb1a', '#c5bceb10', '#c5bceb06']

export function flue({ d }, x, y, t, night, seed = 0) {
  // A shared sea breeze bends the plumes. Individual fires have different
  // buoyancy and shed wisps at their own pace, independent of camera position.
  const height = 23 + ((seed * 13 + 11) % 21)
  const wind = 30 + 6 * Math.sin(t * 0.68) + ((seed * 7) % 11)
  const count = 8 + (seed % 4)
  const phase = t * (0.15 + (seed % 7) * 0.009) + seed * 0.31
  const colors = night ? mist : smoke
  for (let i = 0; i < count; i++) {
    const age = (phase + i / count) % 1
    const curl = Math.sin(age * 11 - t * 1.4 + seed)
    const center = x + wind * age ** 1.7 + age * 6 * curl
    const top = y - height * age * (1.45 - 0.45 * age) + age * 4 * Math.sin(seed + i * 2.5 + t)
    const half = Math.round(2 + age * (4 + (i % 3)))
    const tint = colors[Math.floor(age * colors.length)]
    d(tint, center - half, top, 2 * half + 1, 2 + (i % 2))
    d(tint, center - half / 2, top - 2, half + 1, 2)
    if (i % 2) d(tint, center + half - 1, top - 1, half, 1)
  }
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
