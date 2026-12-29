import { hull } from '../../../lands/kit/behind/marks.js'
import { smoke } from '../craft.js'
import { halo } from '../light.js'
import { blend } from '../palettes.js'
import { flicker } from './strip.js'

const { round, sin, cos } = Math

// The brightest colours are reserved for the lit glass inside a frame.
// All these fittings stay darker than the playable lip of a platform.
export function stain(p) {
  return {
    dark: blend(p.near, '#0c1026', 0.27),
    shadow: blend(p.near, p.mid, 0.26),
    face: blend(p.mid, p.rim, 0.13),
    trim: blend(p.mid, p.rim, 0.37),
    glow: blend(p.light, p.mid, 0.22),
  }
}

export function windowpane(b, p, x, y, w, h, lit = true) {
  const { dark, trim, glow } = stain(p)
  const { d } = b
  x = round(x)
  y = round(y)
  d(dark, x - w - 3, y - h - 2, 2 * w + 7, 2 * h + 5)
  d(trim, x - w - 1, y - h - 1, 2 * w + 3, 2 * h + 3)
  d(lit ? glow : p.mid, x - w, y - h, 2 * w + 1, 2 * h + 1)
  d(lit ? p.light : p.near, x - w, y - h, 2 * w + 1, round(h * 0.8))
  if (w > 3) d(dark, x, y - h - 1, 1, 2 * h + 3)
  if (h > 4) d(dark, x - w - 1, y - 1, 2 * w + 3)
  d(dark, x - w - 4, y + h + 2, w * 2 + 9, 3)
  d(trim, x - w - 4, y + h + 2, w * 2 + 9)
  if (lit) halo(b.ctx, x, y, w * 3, p.light)
}

export function lamp(move, p, x, y, length, width = 4, gust = 0.12) {
  const { dark, trim, glow } = stain(p)
  move((b, t) => {
    const sway = gust * (sin(t * 1.21 + x) + 0.24 * sin(t * 2.27 + x))
    const a = round(x + sin(sway) * length)
    const v = round(y + cos(sway) * length)
    const h = round(width * 1.5)
    b.line(dark, x, y, a, v)
    b.d(dark, a - width - 1, v, 2 * width + 3, h + 5)
    b.d(trim, a - width - 1, v, width * 2 + 3)
    b.d(glow, a - width + 1, v + 2, width * 2 - 1, h + 1)
    b.d(p.light, a - 1, v + 3, 2, h - 1)
    b.d(dark, a - 1, v + h + 5, 3, 2)
    b.ctx.globalAlpha = 0.78 + 0.2 * sin(t * 2.4 + y)
    halo(b.ctx, a, v + h / 2, width * 6, p.light)
    b.ctx.globalAlpha = 1
  })
}

// Split cedar boards darken down the side facing away from the window.
export function cottage(b, p, move, x, y, w, h, heated = true) {
  const { d, rnd } = b
  const { dark, face, shadow, trim } = stain(p)
  const red = blend(p.mid, p.night ? '#633d5d' : '#b54046', 0.43)
  const half = round(w / 2),
    peak = round(half * 0.73)
  const roof = y - h
  const pipe = x + round(half * 0.6)
  const top = roof - peak
  d(dark, x - half, roof - 1, w, h + 5)
  for (let i = 3; i < h; i += 6) {
    d(shadow, x - half + 3, roof + i, w - 6, 5)
    d(face, x - half + 4, roof + i, w - 6, 1)
    d(p.mid, x - half + 4, roof + i + 1, half * 1.28, 2)
    d(trim, x - half + 6 + rnd() * 9, roof + i, half * rnd() * 0.42)
    d(dark, x + half * 0.44, roof + i, 3, 5)
  }
  d(dark, pipe - 6, top - 7, 13, peak)
  d(p.mid, pipe - 5, top - 7, 7, peak)
  for (let j = 0; j < peak; j += 6) d(face, pipe - 5, top + j, 7)
  d(dark, pipe - 8, top - 8, 17, 5)
  d(trim, pipe - 8, top - 8, 17)
  for (let i = 0; i <= peak; i++) {
    const r = round(((half + 6) * i) / peak) + 2
    d(dark, x - r - 2, top + i, 2 * r + 5, 5)
    d(shadow, x - r, top + i, 2 * r + 1)
    d(i % 6 ? red : shadow, x - r, top + i, 1.38 * r + 1)
    if (i % 6 === 1) d(face, x - r, top + i, r)
    d(trim, x - r - 1, top + i, 3)
    if (i % 9 < 7) d(face, x + r, top + i, 2)
  }
  d(face, x - half - 8, roof + 1, w + 16)
  const n = w > 110 ? 3 : 2
  for (let i = 0; i < n; i++) {
    const u = x + round(((i - (n - 1) / 2) * w) / (n + 0.4))
    const v = roof + round(h * 0.49)
    const size = Math.min(7, round(w / 13))
    const lit = i === 0 || (heated && i === 1)
    windowpane(b, p, u, v, size, size + 2, lit)
    if (lit) flicker(move, p, u, v, 34)
  }
  if (heated) move((b, t) => smoke(b, p, pipe, top - 8, t))
}

export function timber(b, p, x, top, foot, r = 6) {
  const { dark, face, shadow, trim } = stain(p)
  const h = foot - top
  b.d(dark, x - r, top, 2 * r + 1, h)
  b.d(shadow, x - r + 1, top + 1, r * 1.45, h - 1)
  b.d(face, x - r + 1, top + 1, 2, h - 1)
  for (let i = top + 7; i < foot; i += 17 + b.rnd() * 30) {
    b.d(p.mid, x - r + 2 + b.rnd() * r, i, 1, 6 + b.rnd() * 12)
  }
  b.d(dark, x - r - 1, top + 4, r * 2 + 3, 4)
  b.d(trim, x - r - 1, top + 4, r * 1.5)
}

export function pennant(move, p, x, y, w, h, side = 1) {
  const cloth = blend(p.far, p.rim, 0.46)
  const lining = blend(cloth, p.near, 0.48)
  const hem = blend(cloth, p.light, 0.45)
  move((b, t) => {
    for (let i = 0; i < w; i++) {
      const u = i / w
      const phase = u * 6 - t * 3 + x
      const v = y + u * (sin(phase) * 4 + sin(phase * 0.51) * 2 + 4)
      const drop = h * (1 - 0.42 * u) - (u > 0.7 ? (u - 0.7) * h : 0)
      const a = x + side * i
      b.d(sin(phase + 1) > -0.5 ? cloth : lining, a, v, 1, drop)
      if (i < 2 || i === 7) b.d(hem, a, v, 1, drop)
      if (u < 0.83) b.d(hem, a, v)
    }
  })
}

// A packed stack of shingles follows the pitch of each roof.
export function mill(b, p, move, x, y, h) {
  const { face, trim, shadow, dark } = stain(p)
  const v = y - h
  for (let i = 0; i < h; i++) {
    const w = round(19 + (16 * i) / h)
    b.d(dark, x - w, v + i, 2 * w + 1)
    b.d(shadow, x - w + 1, v + i, w * 1.6)
    b.d(i % 8 ? face : shadow, x - w + 1, v + i, w)
    b.d(trim, x - w + 1, v + i, 2)
  }
  hull(b, dark, [
    [x - 30, v + 5],
    [x, v - 31],
    [x + 30, v + 5],
  ])
  for (let i = 1; i <= 31; i++) {
    b.d(i % 6 ? p.mid : dark, x - i * 0.81, v - 29 + i, i * 1.17)
    b.d(trim, x - i * 0.81, v - 29 + i, 2)
  }
  windowpane(b, p, x - 7, y - 29, 4, 7)
  const sail = blend(p.mid, p.rim, 0.42)
  move((b, t) => {
    for (let i = 0; i < 4; i++) {
      const a = t * 0.31 + (i * Math.PI) / 2
      const point = (u, q) => [x + u * cos(a) - q * sin(a), v + u * sin(a) + q * cos(a)]
      hull(b, sail, [point(17, 0), point(65, -1), point(67, 11), point(20, 6)])
      b.line(dark, x, v, ...point(70, 0), 3)
      b.line(face, x, v, ...point(70, 0))
      for (let j = 21; j < 68; j += 6) b.line(shadow, ...point(j, 0), ...point(j, j * 0.16 + 1))
    }
    b.disk(dark, x, v, 8)
    b.disk(trim, x, v, 5)
    b.disk(p.mid, x, v, 3)
  })
}

export function ring(b, c, x, y, w, h, angle = 0, weight = 1) {
  const u = cos(angle),
    v = sin(angle)
  const n = round(Math.max(w, h) * 5)
  let a = x + w * u,
    q = y + w * v
  for (let i = 1; i <= n; i++) {
    const turn = (i * Math.PI * 2) / n
    const l = w * cos(turn),
      r = h * sin(turn)
    const f = x + l * u - r * v,
      k = y + l * v + r * u
    b.line(c, a, q, f, k, weight)
    a = f
    q = k
  }
}
