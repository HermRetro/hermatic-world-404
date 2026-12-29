import { yesterday } from './reels.js'
import { backdoor } from './backdoors.js'
import { routeLight } from './waylights.js'
import { summit, mill } from './works.js'
import { halo } from '../scenery/light.js'
import { heartwood } from './heartwood.js'
import { paint } from '../life/craft.js'
import { palette } from '../scenery/palettes.js'
import { order, unlocked } from './travel.js'

export const dark = '#11142e',
  fire = '#ffb568',
  hot = '#fff0ad',
  blue = '#a9fff9'
const { sin, cos } = Math

export function beacon(b, x, y, c = fire, r = 22) {
  halo(b.ctx, x, y, r, c)
  b.disk(c, x, y, 3)
  b.d('#fffadd', x - 1, y - 2, 3, 4)
}

export function glyph(b, x, y, m, c) {
  const { line, d, disk } = b
  if (m === 0) {
    for (let j = 0; j < 3; j++)
      for (let i = 0; i < 17; i++) d(c, x - 8 + i, y - 5 + j * 5 + sin(i * 0.57 + j * 0.32) * 1.7, 1, 2)
  } else if (m === 1) {
    for (let i = 0; i < 5; i++) disk(c, x + 5 * cos(i * 1.257), y + 5 * sin(i * 1.257), 3)
    disk(dark, x, y, 3)
  } else {
    line(c, x - 9, y + 5, x - 2, y - 7, 2)
    line(c, x - 2, y - 7, x + 5, y + 5, 2)
    line(c, x + 3, y + 1, x + 6, y - 3, 2)
    line(c, x + 6, y - 3, x + 10, y + 5, 2)
    d(c, x - 10, y + 6, 22, 2)
  }
}

export function stamp(b, x, y, mark, lit, t, number = true) {
  const { disk, d } = b
  const c = [blue, '#ffbc8e', '#cbbeff'][mark]
  d(dark, x - 4, y - 32, 9, 32)
  d('#97605e', x - 1, y - 26, 3, 26)
  disk(dark, x, y - 29, 20)
  disk(lit ? c : '#8e7981', x, y - 29, 18)
  disk(dark, x, y - 29, 16)
  if (lit) halo(b.ctx, x, y - 29, 36, c)
  glyph(b, x, y - 29, mark, lit ? hot : c)
  if (number) {
    const n = order.indexOf(mark)
    d(dark, x - 13, y - 58, 27, 12)
    d('#805259', x - 12, y - 57, 25, 9)
    for (let i = 0; i <= n; i++) disk(lit ? hot : dark, x + i * 8 - n * 4, y - 53, 2)
  }
  if (lit) d(hot, x - 6 + 6 * sin(t), y - 47, 6)
}

export function bell(b, x, base, lit, t, rise = 0) {
  const { disk, d } = b
  const c = lit ? hot : fire
  const y = base - rise
  d(dark, x - 3, y - 49, 7, 50 + rise)
  d('#804657', x - 1, y - 24, 2, 24 + rise)
  d(dark, x - 6, base - 5, 13, 5)
  d('#bb7555', x - 5, base - 5, 11, 2)
  disk(dark, x, y - 31, 17)
  disk('#935054', x, y - 31, 14)
  disk(dark, x, y - 31, 13)
  disk(c, x, y - 23, 3)
  disk(c, x, y - 34, 7, 8)
  d(c, x - 8, y - 31, 17, 5)
  d('#a66250', x + 3, y - 37, 3, 8)
  d(hot, x - 5, y - 37, 2, 5)
  d(hot, x - 10, y - 27, 21, 2)
  for (const j of [-1, 1]) d(c, x + j * (20 + sin(3 * t) * 2), y - 35, 1, 7)
  if (lit) halo(b.ctx, x, y - 30, 32, c)
}

export function envelope(b, x, y, c = hot) {
  b.d(dark, x - 12, y - 8, 25, 17)
  b.d(c, x - 10, y - 6, 21, 13)
  for (const j of [-1, 1]) b.line('#885365', x, y + 1, x + 10 * j, y - 6, 2)
  b.disk('#c4494f', x, y + 1, 3)
}

// Allow room for the return-side buildings and the structures they join.
export const frontage = 116
export const interiorSpan = 244

export function openingArt(b, p, g, t, inside = null) {
  const { ctx, d } = b
  const x = inside ? p.x : p.at,
    walk = inside ?? p.outside
  const y = Math.round(walk.surface(x)),
    site = p.site.id
  const open = unlocked(g, p)
  const id = p.id
  if (!open && !inside && id === 'sign') {
    if (g.finds.has('addressed')) {
      d(dark, x - 2, y - 43, 4, 43)
      envelope(b, x, y - 29, g.night ? hot : '#95818b')
    }
    return
  }
  if (!open && id === 'past') return
  ctx.save()
  ctx.translate(x, y)
  // Cut into slopes on both faces, keeping the path's light edge intact.
  ctx.beginPath()
  const roof = walk.below ? Math.round(walk.support.surface(x)) - y : null
  const top = Math.min(inside ? -224 : -154, roof ?? 0)
  const span = inside ? interiorSpan : frontage
  const left = Math.max(-span, walk.left - x)
  const right = Math.min(span, walk.right - x)
  ctx.moveTo(left, top)
  ctx.lineTo(right, top)
  const ground = (j) => Math.round(walk.surface(x + j)) - y
  for (let j = right; j >= left; j--) ctx.lineTo(j, ground(j))
  ctx.closePath()
  ctx.clip()
  const colors = palette(p.site, g.night)
  const c = paint(colors)
  if (id === 'tree') heartwood(b, c, site, ground, t, roof, inside)
  else if (id === 'mill') mill(b, c, colors, roof, t, inside)
  else if (id === 'mount') summit(b, c, colors, roof, ground, t, inside)
  else if (id === 'past') yesterday(b, c, colors, ground, t, inside)
  else backdoor(b, c, colors, id, ground, t, open, inside)
  if (open) routeLight(b, c, site, id, ground, t, inside)
  ctx.restore()
}
