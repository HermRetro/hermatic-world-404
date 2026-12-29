import { fissure } from './below.js'
import { halo } from '../scenery/light.js'
import { shoal } from './river.js'

const { sin, cos, round } = Math

function glacier(b, c, g, w, t) {
  const at = w.fracture
  const y = round(w.support.surface(at))
  const open = g.finds.has(fissure)
  const age = g.reduced ? Infinity : g.time - g.foundAt[fissure]
  const { d, line } = b
  for (let i = -43; i <= 43; i++) {
    const x = i + at
    d(c.iron, x, y + 1, 1, 12)
    d(open ? c.steel : c.ice, x, y, 1, open ? 2 : 5)
    const h = open ? 4 : 13 + sin(i * 0.31) * 4
    d(c.steel, x, y + 4, 1, h)
    if (i % 7 === 0) d(c.ice, x, y + 3, 1, h)
  }
  for (const sign of [-1, 1]) {
    if (!open) {
      line(c.iron, at + sign * 26, y, at + sign * 11, y + 8, 2)
      line(c.iron, at + sign * 11, y + 8, at + sign * 18, y + 13)
    }
    for (let i = 1; i <= 8; i++) {
      const u = (t * 0.28 + i * 0.261) % 1
      const x = at + sign * (8 + 19 * sin(i * 5 + u))
      d(c.ice, x, y + 17 - u * 47, 2)
      if (age < 1.05)
        d(c.ice, at + sign * (i * 4 + 32 * age), y + 10 + 178 * age * age + sin(i * 4) * 18, 5, 4)
    }
  }
  if (open) halo(b.ctx, at, y + 23, 52, c.ice)
}

function current(b, g, q, t) {
  const { d, disk, line } = b
  const active = g.finds.has(shoal)
  const age = g.reduced || g.foundAt[shoal] == null ? Infinity : g.time - g.foundAt[shoal]
  const { seam: x, top: y } = q
  // The same fish break the surface and lead the eye to the new route.
  const light = active ? '#bdfad6' : '#77c9ae'
  for (let i = 0; i < 7; i++) {
    const phase = 0.68 * t + i * 0.47
    const up = age < 4 ? Math.min(1, Math.max(0, (age - 0.13 * i) / 2.9)) : 0
    const u = x - 14 + sin(phase) * 36,
      v = y + 115 + cos(phase) * 16 - 558 * up * up
    disk(light, u, v, 5, 2)
    line(light, u - 3, v, u - 9, v + 2 * sin(t * 5 + i), 2)
    d('#143c4c', u + 3, v - 1)
    if (i % 3 === 0) halo(b.ctx, u, v, 19, light)
  }
  for (let i = 0; i < 23; i++) {
    const a = (i * 0.37 + t * 0.39) % 1
    d(light + 'b4', x - 14 + sin(i * 2 + a * 7) * 26, y + 102 - 132 * a, 2, 2)
  }
}

export function trailSigns(b, c, g, s, t, ox, W) {
  if (s.pool?.seam === s.right && s.right > ox - 90 && s.right < ox + W + 90) current(b, g, s.pool, t)
  if (s.id === 'frost') {
    const floor = s.walks.find((w) => w.fracture != null)
    if (floor.fracture > ox - 90 && floor.fracture < ox + W + 90) glacier(b, c, g, floor, t)
  }
  const key = s.journey?.points
  if (key) {
    const { x, y } = key
    const open = g.finds.has(key.key)
    const sign = open ? 1 : -1
    b.d(c.ink, x - 9, y - 8, 19, 8)
    b.d(c.steel, x - 7, y - 7, 15, 3)
    b.line(c.ink, x, y - 6, x + 9 * sign, y - 32, 4)
    b.line(c.steel, x + 1, y - 6, x + 9 * sign + 1, y - 32, 2)
    b.disk(c.ink, x + 9 * sign, y - 32, 6)
    b.disk(open ? c.sage : c.red, x + 9 * sign, y - 32, 4)
  }
}
