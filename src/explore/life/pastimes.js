import { circle } from '../scenery/paths.js'
import { brush } from '../../art/brush.js'
import { hull } from '../../lands/kit/behind/marks.js'
import { halo } from '../scenery/light.js'
import { palette } from '../scenery/palettes.js'
import { paint, lineOf, note, wheel } from './craft.js'
import { flock } from './habitats.js'
import { isBiting, tossPosition } from './actions.js'

const { round, cos, sin, abs, min, PI } = Math
function ripple(b, x, y, r, col) {
  for (let i = 0; i < 8 * r; i++) {
    const u = (i * PI) / (r * 4)
    b.d(col, x + cos(u) * r, y + sin(u) * r * 0.22)
  }
}

// Draw a permanent inlet on the far bank. The rod, stones and ripples
// all meet the same line, even when the near bank runs uphill.
function inlet(s, x) {
  return (
    Math.round(Math.min(s.floor.surface(x + 38), s.floor.surface(x + 92), s.floor.surface(x + 138))) - 15
  )
}
export function farBank(b, c, s, x, t) {
  const y = inlet(s, x)
  const { d, line, disk } = b
  const shade = s.id === 'marsh' || s.id === 'overflow' ? c.pine : c.iron
  for (let i = -86; i <= 86; i++) {
    const z = x + 93 + i
    const k = Math.abs(i) / 86
    const start = y - 5 + Math.round(54 * k ** 7 + 2 * Math.sin(z * 0.13))
    const v = Math.max(0, Math.round(s.floor.surface(z)) - start + 3)
    if (!v) continue
    d(shade, z, start, 1, v)
    if (i % 19 < 8) d(c.steel, z, start, 1)
  }
  for (let i = 0; i < 16; i++)
    d(c.ice + '77', x + 34 + ((67 * i) % 108) + 4 * sin(i + t), y + ((i * 7) % 13), 4 + (i % 4))
  for (const j of [36, 152]) {
    for (let i = 0; i < 8; i++) {
      const u = x + j + i * 2
      const v = round(s.floor.surface(u))
      const end = y - 6 - abs(14 * sin(u))
      line(c.dark, u, v, u + i - 3, end, 2)
      if (i % 3 === 1) disk(c.wood, u + i - 3, end, 2, 5)
    }
  }
}
export function handcar(b, g, c, s, x, t) {
  const { line, d } = b
  const ride = g.activity?.kind === 'haul'
  const ground = (u) => round(s.floor.surface(u))
  for (let i = x - 50; i <= x + 203; i++) {
    const v = ground(i)
    d(c.iron, i, v - 3, 1, 4)
    d(c.steel, i, v - 3)
    if (!(i % 15)) d(c.grain, i - 2, v - 2, 5, 2)
  }
  const u = ride ? g.hero.x : x,
    v = ground(u) - 11
  for (const i of [-15, 15]) wheel(b, c, u + i, ground(u + i) - 8, 7, ride ? t * 8 : 0)
  d(c.ink, u - 25, v - 13, 50, 13)
  d(c.wood, u - 23, v - 11, 46, 8)
  d(c.grain, u - 23, v - 11, 46, 2)
  line(c.ink, u, v - 10, u, v - 32, 4)
  const h = ride ? sin(t * 6) * 6 : 0
  line(c.grain, u - 19, v - 31 - h, u + 19, v - 31 + h, 3)
}

export function booth(b, c, g, x, y) {
  const { d, disk } = b
  const active = g.activity?.kind === 'toss'
  d(c.ink, x - 59, y - 93, 118, 93)
  for (let i = 0; i < 9; i++) d(i % 2 ? c.shade : c.dark, x - 54 + 12 * i, y - 82, 12, 82)
  for (let i = 0; i < 11; i++) disk(i % 2 ? c.red : c.cloth, x - 55 + 11 * i, y - 89, 7, 9)
  const u = x + (active ? tossPosition(g) : 0)
  for (let i = -2; i <= 2; i++) disk(g.finds.has('jackpot') ? c.light : c.wood, x + 18 * i, y - 75, 3)
  d(c.wood, x - 55, y - 43, 110, 7)
  d(c.rope, x - 55, y - 43, 110)
  d(c.light, u - 2, y - 65, 5, 22)
  disk(c.red, u, y - 64, 4)
  ripple(b, x, y - 57, 13, c.light)
  if (g.activity?.kind === 'win') halo(b.ctx, x, y - 57, 71, c.light)
}

function throughGlass(b, g, c, W, H, t) {
  const { ctx, d, disk, line } = b
  const r = min(101, H / 3)
  ctx.save()
  ctx.translate(round(W / 2), round(H * 0.43))
  disk(c.ink, 0, 0, r + 10)
  disk(c.rope, 0, 0, r + 6)
  disk(c.ink, 0, 0, r + 4)
  ctx.beginPath()
  circle(ctx, 0, 0, r)
  ctx.clip()
  d(c.iron, -110, -110, 220, 220)
  for (let i = 0; i < 64; i++) d(c.ice, 92 * sin(i * 51), 96 * cos(i * 43), 1 + (i % 2), 1)
  const id = g.site.id
  const x = round(8 * sin(t * 0.4))
  if (id === 'frost' || id === 'moonlit-heights') {
    disk(c.ice, 21, -9, 48)
    for (let i = 0; i < 6; i++)
      hull(b, c.dark, [
        [-123 + i * 44, 115],
        [-73 + i * 38, -11 + 44 * sin(i)],
        [30 + i * 41, 115],
      ])
    for (let i = 0; i < 4; i++) {
      const u = x + i * 36 - 66,
        y = sin(i * 5 + t) * 12 - 36
      for (const side of [-1, 1]) line(c.ink, u, y, u + side * 13, y + 8 * sin(i + t * 3), 3)
    }
  } else if (id === 'cloud' || id === 'samehill') {
    for (let i = -1; i <= 1; i++) {
      const u = x + i * 48,
        v = i * 26 + sin(i + t) * 6
      disk(c.red, u, v - 26, 23, 27)
      disk(c.rope, u, v - 26, 13, 27)
      for (const j of [-1, 1]) line(c.cloth, u + j * 15, v - 8, u + j * 8, v + 16)
      d(c.wood, u - 9, v + 13, 18, 11)
    }
  } else {
    for (let i = 0; i < 9; i++) {
      const u = sin(t * 0.21 + i) * 84,
        v = cos(t * 0.27 + i * 26) * 80
      if (id === 'glass')
        hull(b, c.steel, [
          [u, v - 26],
          [u - 9, v + 12],
          [u + 6, v + 21],
        ])
      else {
        disk(c.pine, u, v, 17, 11)
        for (let j = -2; j < 3; j++) line(c.steel, u + j * 6, v + 6, u + j * 6 + 6 * sin(t + j), v + 34)
      }
    }
  }
  for (const sign of [-1, 1]) {
    d(c.rope, sign * 72, -1, 28 * sign, 2)
    d(c.rope, -1, sign * 72, 2, 28 * sign)
  }
  ctx.restore()
}

export function pastimes(ctx, g, pos, W, H) {
  const a = g.activity
  if (!a || g.trip || g.cable || g.climb) return
  const b = brush(ctx)
  const { line, disk, d } = b
  const c = paint(palette(g.site, g.night)),
    kind = a.kind
  const t = g.reduced ? 0.63 : g.time - a.began
  if (kind === 'look') return throughGlass(b, g, c, W, H, t)
  const x = pos.x,
    y = pos.y
  const dir = a.dir || 1
  const u = x + a.at - g.hero.x - (g.room ? 0 : 32)
  if (kind === 'fish' || kind === 'caught' || (kind === 'miss' && a.at !== 3325) || kind === 'skip') {
    const dir = 1
    const z = x + a.at - g.hero.x + 93
    const surface = y + inlet(g.site, a.at) - g.hero.y
    if (kind === 'skip') {
      const v = min(1, t * 0.46)
      const k = v * 5
      if (v < 1) disk(c.light, z + dir * (v - 0.5) * 94, surface - 31 * (1 - v) * abs(sin(PI * k)), 3, 2)
      for (let i = 0; i < 5; i++)
        if (k >= i && k - i < 1.5)
          ripple(b, z + dir * (i - 2.5) * 19, surface, round((k - i) * 15), c.ice)
    } else {
      const bite = isBiting(g)
      const h = surface + (bite ? 8 : -3 + 2 * sin(t * 4))
      const end = kind === 'caught' ? z - dir * 44 : z
      const v = kind === 'caught' ? y - 48 : h
      line(c.ink, x + dir * 9, y - 16, x + dir * 35, y - 67, 3)
      line(c.rope, x + dir * 9, y - 16, x + dir * 35, y - 67)
      lineOf(b, c.ice, x + dir * 35, y - 67, end, v, 7)
      disk(c.red, end, v, 4)
      d(c.ice, end - 3, v + 1, 7, 2)
      ripple(b, z, surface + 1, 10 + 5 * sin(t * 5), c.ice)
      if (bite || kind === 'miss')
        for (let i = 0; i < 9; i++) disk(c.ice, z + 19 * sin(i), surface - abs(15 * sin(t * 7 + i)), 1)
      if (bite) halo(ctx, z, h, 31, c.light)
      if (kind === 'caught') {
        if (g.night) {
          for (let j = 0; j < 5; j++)
            line(c.light, end, v, end + 10 * cos(PI * 0.4 * j), v + 10 * sin(PI * 0.4 * j), 4)
        } else {
          disk(c.ice, end, v, 6, 11)
          disk(c.ink, end - 2, v - 6, 2)
          hull(b, c.steel, [
            [end, v + 7],
            [end - 8, v + 17],
            [end + 8, v + 17],
          ])
        }
      }
    }
  } else if (kind === 'echo' || kind === 'tune' || kind === 'light' || kind === 'lens') {
    if (kind === 'light' || kind === 'lens') {
      const angle = sin(t) * 0.55 - 0.84
      hull(b, '#ffeb9b55', [
        [u, y - 56],
        [u + 175 * cos(angle), y - 56 + 175 * sin(angle)],
        [u + 175 * cos(angle + 0.3), y - 56 + 175 * sin(angle + 0.3)],
      ])
    } else
      for (let i = 0; i < 3; i++) {
        const r = (t * 55 + i * 37) % 111
        for (let j = 0; j < 128; j++) d(c.light, u + r * cos(j / 20), y - 72 + r * sin(j / 20))
      }
  } else if (kind === 'feed' || kind === 'plant' || kind === 'garden') {
    for (let i = 0; i < 18; i++) {
      const v = g.reduced ? 1 : min(1, t * (1 + i * 0.08))
      const z = x + dir * (i * 3 + 17) * v
      const floor = g.room ? y : y + g.site.floor.surface(g.hero.x + z - x) - g.hero.y
      d(i % 2 ? c.rope : c.light, z, floor - 3 - (1 - v) * (20 + 97 * v), 2, 2)
    }
    if (kind === 'feed') flock(b, g, x, y, dir, g.reduced ? 2 : t)
  } else if (
    kind === 'show' ||
    kind === 'portrait' ||
    kind === 'sketch' ||
    kind === 'draw' ||
    kind === 'paint' ||
    kind === 'read'
  ) {
    d(c.ink, u - 51, y - 119, 102, 65)
    d(kind === 'show' ? c.shade : c.cloth, u - 48, y - 116, 96, 59)
    const k = kind === 'show' ? t : 0
    const flip = g.site.id === 'silent' || g.site.id === 'frames' ? -1 : 1
    disk(c.grain, u + flip * 20, y - 97, 12)
    for (let i = -2; i <= 2; i++)
      hull(b, c.iron, [
        [u + i * 16 - 12, y - 57],
        [u + i * 16, y - 84 + 11 * cos(i * 3 + k)],
        [u + i * 16 + 12, y - 57],
      ])
    const v = u + flip * 24 * sin(k * 1.5)
    disk(c.ink, v, y - 81, 8)
    d(c.ink, v - 6, y - 76, 13, 15)
    d(c.ice, v + flip * 4, y - 83, 2, 2)
    if (kind === 'show')
      for (const j of [-1, 1]) d(c.red, u + j * 47, y - 116, -j * (13 + 9 * cos(t * 1.8)), 59)
  } else if (['nap', 'rest', 'inn', 'bath'].includes(kind)) {
    for (let i = 0; i < 3; i++) {
      const a = (t * 15 + i * 13) % 39
      disk('#e8eaee75', x + 11 * sin(i + a * 0.08), y - 44 - a, 2 + a * 0.08)
    }
  } else if (kind === 'train' || kind === 'post' || kind === 'books' || kind === 'maps') {
    note(b, c, u, y - 63 + sin(t * 2) * 7)
  } else if (kind === 'clock') {
    const z = x + sin(t * 2) * 77
    disk(c.iron, z, y - 5, 8, 5)
    disk(c.rope, z - 4, y - 11, 4)
    line(c.grain, z, y - 7, z, y - 22)
    disk(c.grain, z, y - 21, 3)
  } else if (!['haul', 'toss', 'miss'].includes(kind)) {
    for (let i = 0; i < 11; i++) {
      const v = (t * 1.4 + i * 0.51) % 1
      if (v < 0.83) d(c.light, u + cos(i * 14) * v * 27, y - 37 - v * 41, 2, 2)
    }
  }
}
