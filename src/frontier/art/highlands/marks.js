import { cream, ink, peach } from '../../../brush.js'

// The silhouettes are drawn on the same integer grid as the walking surfaces.
// Fill horizontal spans instead of stroking antialiased canvas paths.
export function shape({ d }, color, points) {
  let top = Infinity,
    bottom = -Infinity
  for (const [, y] of points) {
    top = Math.min(top, y)
    bottom = Math.max(bottom, y)
  }
  const cuts = []
  for (let y = Math.ceil(top); y < bottom; y++) {
    cuts.length = 0
    let [x0, y0] = points.at(-1)
    for (const [x1, y1] of points) {
      if (y0 <= y !== y1 <= y) cuts.push(Math.round(x0 + ((y - y0) * (x1 - x0)) / (y1 - y0)))
      x0 = x1
      y0 = y1
    }
    cuts.sort((a, b) => a - b)
    for (let i = 1; i < cuts.length; i += 2) {
      d(color, cuts[i - 1], y, Math.max(1, cuts[i] - cuts[i - 1]))
    }
  }
}

export function path({ line }, color, points, width = 1) {
  for (let i = 1; i < points.length; i++) {
    const [x, y] = points[i - 1]
    const [u, v] = points[i]
    line(color, x, y, u, v, width)
  }
}

export function glow({ disk }, x, y, radius, color = '#ff9a4919') {
  disk(color, x, y, radius)
  disk(color, x, y, radius * 0.72)
  disk(color, x, y, radius * 0.45)
}

export function glint({ d }, x, y, size, color = cream) {
  d(color, x - size, y, size * 2 + 1)
  d(color, x, y - size - 1, 1, size * 2 + 3)
  d('#ffffff', x, y)
}

export function pane(b, x, y, w, h, lit, frame = ink) {
  const { d } = b
  d(frame, x - 2, y - 2, w + 4, h + 5)
  d(lit ? '#f58959' : '#313255', x, y, w, h)
  d(lit ? '#ffc276' : '#495078', x, y, w, h * 0.6)
  d(lit ? cream : '#706686', x, y, w, 2)
  d(frame, x + Math.floor(w / 2), y, 1, h)
  d(frame, x, y + Math.floor(h * 0.46), w)
  d('#905163', x - 3, y + h + 2, w + 6)
  if (lit) glow(b, x + w / 2, y + h / 2, w + 3, '#ff983113')
}

export function smoke({ d }, x, y, t) {
  for (let i = 0; i < 7; i++) {
    const age = (i + t * 1.55) % 7
    const w = 4 + Math.round(age * 1.8)
    const u = x + age * 2.3 + Math.sin(t * 1.5 + age) * age * 0.95
    const v = y - age * 6
    const light = age > 5 ? '#d2cae218' : '#d2cae238'
    d(light, u - w / 2, v - 1, w, 3)
    d(light, u - w / 3, v - 3, w * 0.7, 2)
  }
}

export function cable({ d }, x, y, end, drop, depth, color = ink) {
  for (let i = 0; i <= end - x; i++) {
    const a = i / (end - x)
    d(color, x + i, y + a * drop + 4 * a * (1 - a) * depth)
  }
}

export function pennant({ d }, x, y, t, cloth = '#bd5050', seam = peach) {
  for (let i = 0; i < 16; i += 2) {
    const v = y + Math.sin((i - t * 18) * 0.42) * i * 0.16 + i * 0.12
    d(cloth, x + i, v, 2, 8 - i * 0.44)
    d(seam, x + i, v, 2)
  }
}

export function near({ ox, W }, x, margin = 48) {
  return x >= ox - margin && x < ox + W + margin
}

// A sawtooth treeline follows the individual saddles of the ridge behind it.
export function forest(b, points, bottom, shade, edge, height) {
  const { d, rnd } = b
  for (let i = 1; i < points.length; i++) {
    const [left, y] = points[i - 1],
      [right, v] = points[i]
    for (let x = left; x < right; x += 4) {
      const foot = Math.round(y + ((v - y) * (x - left)) / (right - left))
      const h = Math.round(height * (0.18 + rnd() * 0.82))
      d(shade, x, foot, 4, bottom - foot)
      d(shade, x + 1, foot - h, 1, h + 2)
      for (let j = 1; j <= 3; j++) {
        const top = foot - Math.round(h * (1 - j * 0.24))
        d(shade, x + 1 - j, top, 2 * j + 1, foot - top + 2)
        if (j === 2 && rnd() < 0.45) d(edge, x + 3, top, 1, 2)
      }
    }
  }
}

export function wheel(b, x, y, r, metal, light) {
  const { disk, line, d } = b
  disk(ink, x, y, r + 2)
  disk(metal, x, y, r)
  disk(ink, x, y, r - 2)
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4
    const u = Math.round(x + (r - 1) * Math.cos(a)),
      v = Math.round(y + (r - 1) * Math.sin(a))
    line(metal, x, y, u, v)
    d(light, u, v)
  }
  disk(metal, x, y, 3)
  d(light, x - 1, y - 2, 2, 2)
  d(ink, x, y)
}

export function crate(b, x, y, w, h) {
  const { d, line } = b
  d(ink, x - 1, y - h - 1, w + 2, h + 3)
  d('#673a4b', x, y - h, w, h)
  for (let i = 2; i < w; i += 4) d('#482c42', x + i, y - h, 1, h)
  line('#b16a53', x + 1, y - 2, x + w - 3, y - h + 1, 2)
  for (const u of [x, x + w - 2]) d('#d48255', u, y - h, 2, h)
  d(peach, x, y - h, w)
  d('#a0554e', x, y - 1, w)
}
