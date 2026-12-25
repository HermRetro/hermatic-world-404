import { brush, ink, peach, violet } from '../../art/brush.js'
import { lamp } from '../../interiors/details.js'
import { design } from '../design.js'
import { floorAt, paths } from '../atlas.js'
import { floors } from '../regions/lantern-hollow.js'
import { indexBySpan } from '@hermretro/hermatic-engine/core/stream'

export function drawProp(b, kind, x, y, size, t, ground = null) {
  const { d, disk, line } = b
  if (kind === 'pine') {
    b.pine(x, y, size, '#26484d', '#75bb97')
    // Follow the trunk's footprint as the bank falls away on either side.
    if (ground) {
      for (let dx = -1; dx < Math.round(size / 39) - 1; dx++) {
        const drop = ground(dx) - y
        if (drop > 0) d('#26484d', x + dx, y, 1, drop)
      }
    }
  }
  if (kind === 'boulder') {
    const radius = Math.round(size * 0.7)
    if (ground)
      for (let dx = -radius; dx <= radius; dx++) {
        const drop = ground(dx) - y
        if (drop > 0) d(ink, x + dx, y, 1, drop)
      }
    b.rock(x, y, size * 0.7, size)
  }
  if (kind === 'flowers') {
    for (let i = -2; i <= 2; i++) {
      const dx = x + i * 5,
        root = ground ? ground(i * 5) : y,
        top = root - size * (0.8 + 0.2 * Math.cos(i * 4))
      line('#45897e', dx, root, dx, top)
      d('#76c796', dx - 2, top + 6, 3, 2)
      disk(i % 2 ? '#ff8b7e' : peach, dx, top, 2)
      d('#ffedab', dx, top)
    }
  }
  if (kind === 'crystal')
    for (let i = -1; i <= 1; i++) {
      const h = i ? size * 0.63 : size,
        u = x + i * h * 0.34,
        root = ground ? ground(Math.round(u - x)) : y
      for (let j = 0; j < h; j++) {
        const w = Math.min(j * 0.54, h * 0.17, (h - j) * 0.84)
        d('#315977', u - w, root - h + j, 2 * w + 1)
        d('#49b7c8', u - w * 0.7, root - h + j, w)
        d('#97f5e7', u - w * 0.7, root - h + j)
      }
    }
  if (ground && (kind === 'lantern' || kind === 'mushroom'))
    for (let dx = -2; dx <= 2; dx++) {
      const drop = ground(dx) - y
      if (drop > 0) d(kind === 'lantern' ? ink : '#c18a94', x + dx, y, 1, drop)
    }
  if (kind === 'lantern') {
    d(ink, x - 2, y - size, 5, size)
    d(violet, x - 1, y - size, 2, size)
    d(peach, x - 3, y - size, 17, 2)
    lamp(b, x + 9, y - size + 9, t, 9)
  }
  if (kind === 'mushroom') {
    d('#c18a94', x - 2, y - size, 5, size)
    disk('#6d3c63', x, y - size, size * 0.7, size * 0.4)
    disk('#e97172', x, y - size - 2, size * 0.68, size * 0.34)
    d('#ffdb9e', x - 4, y - size - 4, 3, 2)
    d('#ffdb9e', x + 2, y - size - 2, 2, 2)
  }
}

const routes = new Map([...paths].map(([name, route]) => [route[0].key.split(':')[0], name]))
const surfaces = floors.filter((f) => 'surface' in f)
const nearby = indexBySpan(
  design.props.filter((p) => p.kind !== 'stag' && p.kind !== 'bird'),
  (p) => [p.x - 100, p.x + 100],
)
export function decorations(ctx, x, y, W, H, t) {
  const b = brush(ctx)
  for (const p of nearby(x, x + W)) {
    const trail = routes.get(p.path)
    const surface = trail === undefined ? surfaces.find((f) => f.id === p.path) : undefined
    if (trail === undefined && !surface) continue
    const ground = (dx) => Math.round(surface ? surface.surface(p.x + dx) : floorAt(p.x + dx, trail)) - y
    const anchor = ground(0)
    if (anchor < -30 || anchor > H + p.size + 30) continue
    drawProp(b, p.kind, p.x - x, anchor, p.size, t, ground)
  }
}
