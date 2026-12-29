import { hull } from '../../lands/kit/behind/marks.js'
import { halo } from '../scenery/light.js'
import { paint } from './craft.js'
import { palette } from '../scenery/palettes.js'

const { sin, cos, round } = Math

// Moths orbit warm lamps. In the tunnels the light moves with the insect.
// A bell startles them out of formation and the prism draws them back down.
export function moths(b, g, s, x, y, t, lit) {
  const c = paint(palette(s, g.night))
  const { disk, d, line } = b
  const deep = s.id === 'mines' || s.id === 'undercroft' || s.id === 'root'
  const glow = deep ? '#77efdd' : s.id === 'amber' ? '#ffb366' : '#fde4ae'
  const ray = g.beam
  const light = ray && ray.id === s.id && g.time - ray.at < 0.75 && (x - ray.x) * (x - ray.end) <= 0
  const bell = g.echo && g.time - g.echo.at < 1.8 && Math.abs(x - g.echo.x) < 152
  const phase = t + x * 0.76
  for (let i = 0; i < 3; i++) {
    const a = phase * (0.7 + i * 0.22) + i * 1.9
    const u = x + round(sin(a) * ((bell ? 39 : lit ? 9 : 19) + i * 5))
    const v = round((light ? ray.y : y) + 7 * cos(a * 2) + 3 * sin(a * 5) - i * 7)
    const h = round(2 + 2 * cos(phase * 14 + i))
    for (const q of [-1, 1]) {
      d(c.ink, u + q * 2 - 1, v + 1, 3, 2)
      d(i === 0 ? c.grain : c.ice, u + q * 2, v + 1, 2)
      line(c.ink, u, v, u + q * 4, v - h, 2)
      line(glow, u, v, u + q * 4, v - h)
      disk(i === 0 ? c.grain : c.ice, u + q * 2, v - h, 1, 1 + round(0.38 * h))
    }
    d(c.dark, u, v - 2, 2, 5)
    d(glow, u, v + 1, 1, 2)
    if (deep) halo(b.ctx, u, v, 11, glow)
  }
}

// Each bird takes its own patch of grain. Marsh birds glide in from
// the lake, finches flutter, and the little cave quail run in on foot.
export function flock(b, g, x, y, side, t) {
  const { ctx, disk, line, d } = b
  const quail = g.site.id === 'burrows'
  const finch = g.site.id === 'amber'
  const ink = '#1c1931'
  for (let i = 0; i < (quail ? 2 : 3); i++) {
    const since = t - (0.86 + 0.33 * i)
    const departure = t - (3.18 - 0.12 * i)
    const leaving = departure > 0
    const air = Math.min(1, Math.max(0, -since / 0.82, departure / 0.78))
    if (air === 1) continue
    const step = since * (finch ? 9 : 6) + i
    const feet = quail || !air
    const hop = feet ? Math.max(0, sin(step)) : 0
    const dx = side * (26 + i * (quail ? 32 : 21) + round(hop * 4 + air * air * 375))
    const py = y + g.site.floor.surface(g.hero.x + dx) - g.hero.y
    const rise = feet ? hop * (air ? 7 : 3) : air * (finch ? 145 : 86) + 6 * sin(air * 6)
    const coat = quail ? '#9882b2' : finch ? '#ffd475' : '#80c9b3'
    const cap = quail ? '#564263' : finch ? '#ba563e' : '#345173'
    ctx.save()
    ctx.translate(round(x + dx), round(py - rise))
    ctx.scale(side * (leaving ? 1 : -1), 1)
    const peck = !air && sin(step) < -0.58
    const h = peck ? -4 : -11
    if (feet) {
      for (const u of [-2, 2]) {
        const lift = hop ? 1 : 0
        d(ink, u, -4, 1, 4 - lift)
        d('#d38d58', u, -1 - lift, 3)
      }
    }
    line(ink, -4, -6, -10, peck ? -13 : -9, 3)
    line(cap, -4, -5, -10, peck ? -12 : -8)
    if (!quail) line(ink, -5, -6, -12, peck ? -10 : -6)
    disk(ink, 0, -7, 7, 5)
    disk(coat, 0, -7, 6, 4)
    disk('#fff1c8', 2, -6, 3, 2)
    disk(ink, 5, h, 5, 4)
    disk(cap, 5, h, 4, 3)
    if (quail) {
      line(ink, 5, h - 3, 7, h - 7)
      disk('#f19570', 8, h - 7, 2)
    } else d(coat, 4, h - 2, 4)
    d('#ffeac2', 6, h - 1, 2, 2)
    d(ink, 7, h - 1)
    d(ink, 9, h + 1, 4, 2)
    d('#fca047', 9, h + 1, 3)
    d('#fff1c8', 5, h + 2, 3)
    if (!quail && !finch) d('#e1aa5c', 11, h + 1, 4)
    if (!peck && !air && sin(step) < 0) d('#fff3ad', 11, h + 3, 2)
    const tip = feet ? -8 : -10 + round(10 * sin(24 * t + i))
    line(ink, -2, -7, -7, tip, 5)
    line(cap, -2, -7, -7, tip, 3)
    d(coat, -6, (tip - 7) / 2, 3)
    d('#ffe3a1', -4, (tip - 9) / 2, 2)
    ctx.restore()
  }
}

export function bat(b, x, y, t, flight) {
  const { line, disk, d } = b
  const ink = '#12132d',
    membrane = '#694c79',
    fur = '#89709b'
  const u = x + round(flight * 17 * sin(3 * t))
  const v = y - 61 + round((4 + flight * 12) * sin(t * 2.8)) - round(flight * 35)
  const lift = round(12 * sin(t * 13))
  for (const q of [-1, 1]) {
    // The wrist leads the tips on each downstroke.
    const wrist = u + q * 10
    const tip = u + q * round(20 + 2 * cos(t * 13))
    const k = v - 6 + lift
    const z = v + round(lift * 0.78 - 4 * cos(13 * t))
    const hem = v + round(lift * 0.57) + 5
    const wing = [
      [u, v],
      [wrist, k],
      [tip, z],
      [u + q * 14, hem - 3],
      [u + q * 12, hem + 1],
      [u + q * 8, hem - 2],
      [u + q * 4, v + 5],
    ]
    hull(b, ink, wing)
    hull(b, membrane, [
      [u, v - 1],
      [wrist, k + 1],
      [tip - q * 3, z],
      [u + q * 11, hem - 2],
      [u + q * 4, v + 2],
    ])
    line(fur, u, v - 1, wrist, k)
    line(ink, wrist, k, tip, z)
    line(ink, wrist, k, u + q * 12, hem)
    line('#9d7391', wrist, k + 1, u + q * 16, z)
    line(ink, wrist, k, u + q * 5, v + 3)
    hull(b, ink, [
      [u + q, v - 3],
      [u + q * 6, v - 10],
      [u + q * 5, v],
    ])
    line('#d77e85', u + 3 * q, v - 3, u + 5 * q, v - 7)
  }
  disk(ink, u, v, 5, 6)
  disk('#473450', u, v, 4)
  disk(fur, u, v + 2, 3, 2)
  d(ink, u - 1, v + 1, 3)
  for (const q of [-1, 1]) {
    d(ink, u + q * 2 - 1, v - 2, 3, 3)
    d('#ffc888', u + q * 2, v - 1, 1, 2)
  }
}

export function newt(b, x, y, t, dir, gait, moving, lit) {
  const { d, disk, ctx, line } = b
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(dir, 1)
  const skin = lit ? '#79decb' : '#579697'
  const ink = '#14172e',
    shade = lit ? '#418496' : '#305079'
  // Lay down the entire silhouette first. Re-inking each segment leaves
  // black bars across the previous one when the tail curls.
  for (const outline of [true, false]) {
    for (let j = 18; j >= 0; j--) {
      const v = round(-4 - (18 - j) * 0.11 + (sin(j * 0.24 + t * 3) * j) / 10)
      const r = round(3 - j / 8)
      const u = -5 - j
      if (outline) d(ink, u - 1, v - r - 1, 2, 2 * r + 3)
      else {
        d(shade, u, v - r, 1, 2 * r + 1)
        d(skin, u, v - r, 1, r + 1)
        if (j % 6 === 0) d('#baf3d2', u, v - r)
      }
    }
  }
  for (const i of [-6, 6]) {
    const phase = gait * 0.28 + i * 0.27
    const u = i + (moving ? round(3 * sin(phase)) : 0)
    const foot = moving && cos(phase) > 0.3 ? -2 : -1
    line(ink, i - 1, -7, u - 1, foot - 3, 3)
    d(ink, u - 1, foot - 1, 5, 2)
    d('#ffc380', u, foot - 1, 3)
  }
  disk(ink, 0, -6, 11, 5)
  disk(shade, 0, -6, 10, 4)
  disk(skin, -1, -7, 9, 3)
  d('#c4e9b4', -6, -4, 12)
  disk(ink, 10, -8, 7, 6)
  disk(skin, 10, -8, 6, 5)
  d('#d8ffd1', 8, -5, 7, 2)
  disk('#ffce85', 11, -10, 3)
  disk(ink, 12, -10, 2)
  d('#fffbce', 12, -11)
  for (let i = 0; i < 3; i++) {
    const v = round(-8 - i * 4 + sin(t * 4 + i))
    line(ink, 5, -11, i + 1, v - 1, 3)
    line('#f79982', 5, -11, i + 1, v - 1, 2)
    d('#ffe0a2', i + 1, v - 1)
    d('#d8ffd1', i * 3 - 7, -9 + (i % 2), 2)
  }
  d('#242e49', 13, -6, 4)
  d(ink, 15, -9)
  ctx.restore()
}

export function sandpiper(b, x, y, t, dir, gait, moving, alert) {
  const { ctx, line, disk, d } = b
  const ink = '#19172d'
  const dip = moving || alert ? 0 : Math.max(0, sin(t * 2.12)) ** 4
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(dir, 1)
  for (const side of [-1, 1]) {
    const step = moving ? side * round(5 * sin(gait * 0.29)) : 0
    const u = side * 3 + step
    const v = moving ? round(Math.max(0, side * 3 * cos(gait * 0.29))) : 0
    line('#c07b59', side * 3, -12, u, -2 - v, 2)
    d(ink, u, -3 - v, 2, 2)
    d(ink, u - 1, -1 - v, 5)
  }
  disk(ink, 0, -14, 11, 6)
  disk('#ebd6b2', 0, -14, 10, 5)
  hull(b, ink, [
    [-15, -20],
    [3, -17],
    [-4, -12],
    [-15, -18],
  ])
  disk('#67607a', -1, -16, 8, 3)
  d('#fff7de', -3, -11, 8)
  for (let i = 0; i < 3; i++) {
    d(ink, -10 + i * 3, -16 + i, 4)
    d('#d3bda6', -9 + i * 3, -17 + i, 3)
  }
  line('#bebec5', -9, -17, -2, -16)
  const u = round(8 + dip * 4),
    v = round(-20 + dip * 9)
  line(ink, 3, -16, u - 1, v - 2, 6)
  line('#ecdcb6', 3, -16, u, v - 1, 5)
  disk(ink, u, v, 6)
  disk('#d1bb9e', u, v, 5)
  d('#fff6da', u - 2, v + 2, 6, 2)
  d('#735764', u - 3, v - 1, 5, 2)
  d(ink, u + 1, v - 1, 2, 2)
  d('#fff5df', u + 1, v - 1)
  d('#fff6c1', u - 2, v - 3, 6)
  line(ink, u + 4, v + 1, u + 13, v + 3 + dip * 6, 2)
  line('#d6844e', u + 4, v + 1, u + 7, v + 2 + dip)
  ctx.restore()
}

// Owls roost on weathered shafts, with the grain under both claws.
export function perch(b, s, x, y, night) {
  const { d, line } = b
  const c = paint(palette(s, night))
  const h = 48 + round(11 * sin(x))
  d(c.ink, x - 4, y - h, 9, h + 2)
  d(c.wood, x - 2, y - h, 4, h + 1)
  d(c.grain, x - 2, y - h, 1, h - 6)
  line(c.ink, x, y - h + 17, x + 9, y - h + 3, 3)
  d(c.ink, x - 11, y - h, 24, 5)
  d(c.grain, x - 9, y - h + 1, 21, 2)
  return y - h
}
