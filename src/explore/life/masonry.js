import { hull } from '../../lands/kit/behind/marks.js'
import { blend } from '../scenery/palettes.js'
import { halo } from '../scenery/light.js'

const { round, sin, cos, PI, sqrt, abs } = Math

// Facades are local to the street sill. Draw to the actual ground on both
// sides even where a bank falls away below the level of the shop floor.
export function wall(b, c, ground, left, right, top, base, stone = false) {
  const { d, rnd } = b
  const deep = blend(base, c.ink, 0.47),
    wash = blend(base, c.cloth, 0.16)
  for (let x = left; x <= right; x++) {
    const foot = ground(x) + 3
    d(c.ink, x, top, 1, foot - top)
    if (x > left + 1 && x < right - 1) {
      d(base, x, top + 2, 1, foot - top - 2)
      if (x < left + 9) d(c.dark + '65', x, top + 2, 1, foot - top - 2)
      else if (x > right - 6) d(wash, x, top + 2, 1, foot - top - 2)
    }
  }
  const end = Math.max(ground(left), ground(right), 0)
  for (let y = top + 3, i = 0; y <= end; y += stone ? 12 : 8, i++) {
    d(deep, left + 2, y, right - left - 3)
    let x = left + 4 + (i % 2 ? 9 : 0)
    for (; x < right - 8; x += stone ? 22 : 28) {
      const w = Math.min(right - 2 - x, round(6 + 14 * rnd()))
      if (stone) d(deep, x, y, 1, 12)
      d(wash + 'a8', x + 1, y + 1, w)
      if (rnd() < 0.43) d(deep + '88', x + 2, y + 4, Math.min(8, w))
    }
  }
  d(c.ink + '55', left + 1, top, right - left, 8)
  for (let x = left + 2; x < right; x++) d(c.ink + '69', x, ground(x) - 8, 1, 11)
}

export function brace(b, c, x, y, u, v, col = c.wood, w = 5) {
  const n = Math.floor(w / 2)
  b.line(c.ink, x - n - 2, y - n - 2, u - n - 2, v - n - 2, w + 4)
  b.line(col, x - n, y - n, u - n, v - n, w)
  b.line(c.cloth + '62', x - n, y - n, u - n, v - n)
}

// Each roof section has its own profile. Tiles tuck underneath the
// next course, with a short shadow over the wall and a bent metal lip.
export function tiles(b, c, left, right, top, bottom, inset, col = c.red) {
  const { d, rnd } = b
  const shade = blend(col, c.ink, 0.5),
    sun = blend(col, c.rope, 0.39)
  for (let y = top; y <= bottom; y++) {
    const f = (y - top) / (bottom - top)
    const dx = round(inset * (1 - f * f))
    const a = left + dx,
      z = right - dx
    const i = (y - top) % 7
    d(c.ink, a - 2, y, z - a + 5, 4)
    d(i === 6 ? shade : i === 0 ? sun : col, a, y, z - a + 1)
    for (let x = a + 6 + (Math.floor((y - top) / 7) % 2) * 6; x < z - 3; x += 13) {
      d(shade, x, y)
      if (i < 5) d(sun, x + 1, y)
      if (!i && rnd() < 0.5) d(col, x + 2, y, Math.min(9, z - x - 1))
    }
    d(shade, a, y, 4)
    d(sun, z - 2, y, 3)
  }
  d(c.ink, left - 2, bottom + 1, right - left + 5, 7)
  d(shade, left, bottom + 1, right - left + 1, 4)
  for (let x = left + 4; x < right - 3; x += 10) d(c.ink, x, bottom + 3, 4, 6)
}

export function peak(b, c, a, z, x, y, eave, col, trim) {
  const { d } = b
  hull(b, col, [
    [a, eave],
    [x, y],
    [z, eave],
  ])
  for (let u = a + 7; u < z - 4; u += 9) {
    const v = round(y + (eave - y) * abs((u - x) / (u < x ? a - x : z - x)))
    d(c.ink + '66', u, v, 2, eave - v)
    d(c.cloth + '26', u + 2, v, 1, eave - v)
  }
  for (const u of [a, z]) brace(b, c, x, y, u, eave, trim, 8)
  d(c.ink, a + 1, eave - 2, z - a - 1, 6)
  d(trim, a + 3, eave - 2, z - a - 5, 3)
}

export function flue(b, c, x, y, z, w = 20, col = c.shade) {
  const { d } = b
  d(c.ink, x - w / 2, y, w, z - y)
  d(col, x - w / 2 + 2, y + 2, w - 4, z - y - 3)
  d(c.ink + '55', x - w / 2 + 2, y + 2, w * 0.35, z - y - 3)
  for (let v = y + 6; v < z - 3; v += 6) {
    d(c.dark, x - w / 2 + 2, v, w - 4)
    d(c.ink + '75', x + 3 * sin(v * 0.5), v, 1, 6)
    d(c.rope + '60', x + 2, v + 1, w / 2 - 4)
  }
  d(c.ink, x - w / 2 - 4, y - 3, w + 8, 10)
  d(col, x - w / 2 - 2, y - 1, w + 4, 6)
  d(c.grain, x - w / 2 - 2, y - 1, w + 4, 2)
}

export function bay(
  b,
  c,
  x,
  base,
  w,
  h,
  panes = 2,
  arch = 0,
  glass = c.night ? '#ffe3a1' : '#ffcf86',
  trim = c.wood,
) {
  const { d } = b
  const y = base - h
  for (let i = -4; i < w + 4; i++) {
    const f = (i - w / 2) / (w / 2 + 4)
    const v = round(y + arch * (1 - sqrt(1 - f * f)))
    d(c.ink, x + i, v - 4, 1, base - v + 5)
    if (i < -2 || i >= w + 2) continue
    d(trim, x + i, v - 2, 1, base - v + 2)
    if (i < 0 || i >= w) continue
    d(c.dark, x + i, v, 1, base - v)
    d(glass, x + i, v + 3, 1, base - v - 5)
    d(c.shade + '65', x + i, base - h * 0.39, 1, h * 0.39 - 2)
    if (i % 16 <= 3) d(c.cloth + '45', x + i, v + 4, 1, base - v - 9)
  }
  for (let i = 1; i < panes; i++) d(c.dark, x + (w * i) / panes - 1, y + 2, 3, h - 2)
  d(c.dark, x, base - h * 0.39, w, 3)
  d(c.ink, x - 6, base, w + 12, 6)
  d(trim, x - 5, base + 1, w + 10, 2)
  halo(b.ctx, x + w / 2, base - h / 2, round(w * 0.8 + 11), glass)
}
export function port(b, c, x, y, r, col = c.light) {
  const { d, disk, line } = b
  for (const [v, tone] of [
    [r, c.ink],
    [r - 2, c.wood],
    [r - 4, c.grain],
    [r - 5, c.dark],
    [r - 7, col],
  ])
    disk(tone, x, y, v)
  line('#fff8dc9e', x - r * 0.45, y + 1, x, y - r * 0.45, 2)
  for (let j = 0; j < 8; j++)
    d(c.rope, x - 1 + (r - 3) * cos((j * PI) / 4), y - 1 + (r - 3) * sin((j * PI) / 4), 2, 2)
}
export function plume(b, c, x, y, t, wind, steam = false) {
  for (let i = 0; i < 10; i++) {
    const f = (t * (steam ? 0.29 : 0.19) + i * 0.1) % 1
    const r = 2 + f * 9
    b.disk(
      (steam ? '#a8e2e2' : '#cca69a') + Math.round((1 - f) * 60 + 16).toString(16),
      x + wind * f + sin(t * 1.3 + f * 10) * 7 * f,
      y - 4 - f * 70,
      r,
      r * 0.74,
    )
  }
}
export function twinkle(b, x, y, t, col) {
  const u = round(1 + 2 * (1 + sin(t * 2 + x)))
  b.d(col, x - u, y, u * 2 + 1)
  b.d(col, x, y - u, 1, 2 * u + 1)
  halo(b.ctx, x, y, 19, col)
}
