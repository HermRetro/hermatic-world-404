import { hull } from '../../lands/kit/behind/marks.js'
import { halo } from '../scenery/light.js'
import { blend } from '../scenery/palettes.js'

const { sin, cos, round, abs, PI } = Math
const shades = new Map()
export function paint(p) {
  if (shades.has(p)) return shades.get(p)
  const tint = (c, n = 0.69) => blend(p.mid, c, p.night ? n * 0.75 : n)
  const colors = {
    night: !!p.night,
    ink: blend('#0b1024', p.near, 0.34),
    dark: blend('#291e36', p.near, 0.49),
    shade: tint('#6d3940'),
    wood: tint('#a35439'),
    grain: tint('#df9855'),
    rope: tint('#f2c182'),
    cloth: tint('#fee1a5'),
    red: tint('#dd4537'),
    sage: tint('#94ba65'),
    pine: tint('#2d796c'),
    iron: tint('#334469'),
    steel: tint('#74adb2'),
    ice: tint('#b7ecea'),
    light: p.light,
    rim: p.rim,
  }
  shades.set(p, colors)
  return colors
}

export function lineOf(b, col, x, y, z, v, sag, weight = 1) {
  const n = Math.max(1, Math.ceil(abs(z - x) / 5))
  let a = x,
    u = y
  for (let i = 1; i <= n; i++) {
    const r = i / n
    const h = y + (v - y) * r + 4 * sag * r * (1 - r),
      next = x + (z - x) * r
    b.line(col, a, u, next, h, weight)
    a = next
    u = h
  }
}
export function crate(b, c, x, y, w = 23, h = 21) {
  const { d, line } = b
  d(c.ink, x, y - h, w, h + 1)
  d(c.shade, x + 2, y - h + 1, w - 4, h - 2)
  for (let j = 3; j < w - 4; j += 5) d(c.wood, x + j, y - h + 3, 4, h - 6)
  line(c.dark, x + 2, y - 3, x + w - 5, y - h + 4, 3)
  line(c.grain, x + 2, y - 4, x + w - 4, y - h + 3, 2)
  for (const v of [y - h + 1, y - 4]) {
    d(c.wood, x + 1, v, w - 2, 3)
    d(c.grain, x + 1, v, w - 2)
    for (const u of [x + 3, x + w - 5]) d(c.dark, u, v + 1)
  }
}
export function bag(b, c, x, y, r = 10) {
  const { line, d } = b
  // The neck puckers under a tie and the base flattens under the load.
  const h = round(r * 1.89)
  for (let j = 0; j < h; j++) {
    const v = j / h
    const w = round(r * (0.24 + 0.78 * Math.sqrt(1 - (1 - v) ** 2) - 0.13 * v ** 7))
    d(c.ink, x - w - 1, y - h + j, 2 * w + 3)
    d(c.wood, x - w, y - h + j, 2 * w + 1)
    d(c.rope, x - w + 2, y - h + j, round(w * 1.5))
    if (j < h - 4) d(c.cloth, x - w + 3, y - h + j, 2)
  }
  d(c.ink, x - r + 2, y - 2, 2 * r - 4, 2)
  for (const q of [-1, 1]) {
    line(c.shade, x - 1, y - h, x + q * 4 - 1, y - h - 5, 4)
    line(c.rope, x, y - h, x + q * 4, y - h - 4, 2)
  }
  d(c.ink, x - 5, y - h, 11, 3)
  d(c.red, x - 4, y - h + 1, 9)
  d(c.shade, x - 3, y - r, 6, 4)
  d(c.grain, x - 2, y - r + 1, 4)
}
export function wheel(b, c, x, y, r, t = 0) {
  const { disk, line } = b
  disk(c.ink, x, y, r)
  disk(c.grain, x, y, r - 2)
  disk(c.dark, x, y, r - 3)
  for (let i = 0; i < 8; i++) {
    const a = (i * PI) / 4 + t
    line(c.wood, x, y, x + (r - 3) * cos(a), y + (r - 3) * sin(a))
  }
  disk(c.ink, x, y, 3)
  disk(c.rope, x, y, 2)
}
export function lamp(b, c, x, y, lit = true) {
  const { d, disk } = b
  disk(c.ink, x, y - 8, 4)
  disk(c.grain, x, y - 8, 2)
  d(c.ink, x - 6, y - 7, 13, 15)
  d(c.wood, x - 5, y - 6, 11, 13)
  d(c.dark, x - 4, y - 5, 9, 11)
  d(lit ? c.light : c.iron, x - 3, y - 4, 7, 8)
  d(lit ? '#fff6d1' : c.steel, x - 3, y - 4, 2, 4)
  d(c.ink, x - 7, y + 6, 15, 3)
  d(c.grain, x - 6, y + 6, 13)
  if (lit) halo(b.ctx, x, y, 35, c.light)
}
export function flame(b, c, x, y, t, r = 1) {
  halo(b.ctx, x, y - 6, 34, '#ff9133')
  for (let i = -4; i <= 4; i++) {
    const h = r * (14 - abs(i) * 1.6 + 5 * sin(t * 8 + i) + 2 * cos(t * 15 - i * 2))
    b.d('#c85334', x + i * r, y - h, r, h)
    b.d('#ffab48', x + i * r, y - h * 0.6, r, h * 0.6)
    if (abs(i) < 2) b.d('#ffef9e', x + i * r, y - h * 0.4, r, h * 0.4)
  }
  for (let j = 0; j < 4; j++) {
    const q = (j * 0.25 + t * 0.42) % 1
    b.d('#ef9e5c', x + q * 13 * sin(q * 4 + j), y - q * 39)
  }
}
export function flowers(b, c, x, y, t, live = true) {
  b.d(c.ink, x - 10, y - 10, 21, 10)
  b.d(c.wood, x - 8, y - 9, 17, 8)
  b.d(c.grain, x - 10, y - 10, 21, 3)
  b.d(c.shade, x + 3, y - 7, 6, 6)
  for (let i = -1; i <= 1; i++) {
    const v = y - (live ? 24 : 14) - i * 2
    const u = x + i * 7 + 2 * sin(t + i)
    b.line(c.pine, x, y - 10, u, v, 2)
    b.disk(c.sage, u - 3, v + 5, 4, 2)
    if (live) {
      b.disk(i ? c.red : c.cloth, u, v, 3)
      b.d(c.rope, u - 1, v - 1, 2, 2)
    }
  }
}
export function bookcase(b, c, x, y, w, h) {
  const { d } = b
  d(c.ink, x, y - h, w, h)
  for (let j = 0; j < h - 16; j += 18) {
    for (let i = 4; i < w - 6; i += 5) {
      const m = round(12 + 3 * sin(i * 78 + j))
      d([c.wood, c.iron, c.pine, c.shade, c.red][(i * 3 + j + round(i / 5)) % 5], x + i, y - j - m, 4, m)
      d(c.grain, x + i, y - j - m + 3, 3)
    }
    d(c.wood, x + 2, y - j - 3, w - 4, 3)
    d(c.grain, x + 2, y - j - 3, w - 4)
  }
  d(c.grain, x - 2, y - h, w + 4, 2)
}

export function planks(b, c, x, y, w, h) {
  b.d(c.ink, x, y, w, h)
  for (let i = 0; i < h - 3; i += 7) {
    b.d(c.shade, x + 2, y + i + 2, w - 4, 6)
    b.d(c.wood, x + 2, y + i + 2, w - 5, 2)
    const u = (i * 941) % (w - 6)
    b.d(c.dark, x + 2 + u, y + i + 2, 2, 6)
  }
}

export function tarp(b, c, x, y, w, h, t, colour = c.red) {
  for (let i = 0; i < w; i++) {
    const v = y + round((i * h) / w + sin(t + i * 0.23))
    b.d(c.ink, x + i, v - 1, 1, 11)
    b.d(i % 18 < 10 ? colour : c.cloth, x + i, v, 1, 7 + 2 * sin(((i % 9) * PI) / 9))
  }
}
export function post(b, c, x, y, z) {
  b.d(c.ink, x - 3, y, 7, z - y + 2)
  b.d(c.wood, x - 2, y + 1, 5, z - y)
  b.d(c.grain, x - 2, y + 1, 1, z - y - 1)
  b.d(c.dark, x - 4, y + 5, 9, 6)
  b.d(c.rope, x - 4, y + 6, 9, 2)
}

export function note(b, c, x, y) {
  b.d(c.ink, x - 9, y - 6, 19, 13)
  b.d(c.cloth, x - 8, y - 5, 17, 11)
  for (const dir of [-1, 1]) b.line(c.shade, x, y, x + 8 * dir, y - 5)
  b.disk(c.red, x, y, 2)
}

export function kiteFlag(b, c, x, y, t) {
  const points = [
    [x, y],
    [x + 13, y - 2 + 2 * sin(t * 3)],
    [x + 26, y + 3 * sin(t * 3 - 2)],
    [x + 19, y + 6],
    [x + 25, y + 12 + 3 * sin(t * 3 - 2)],
    [x + 11, y + 10 + sin(t * 3)],
    [x, y + 12],
  ]
  hull(b, c.red, points)
  b.line(c.cloth, x, y + 2, x + 14, y + 1 + 2 * sin(t * 3))
}
