import { glint, instrument } from './treasures.js'
import { limb } from '../expansions/orchard.js'
import { decking } from '../towns/streetscape.js'
import { halo } from '../scenery/light.js'
import { vehicles } from './carriers.js'
import { places } from './places.js'

const { round, sin, abs } = Math

function edge(b, c, w, t) {
  if (w.skin === 'sail') {
    const { d, line, disk } = b
    const rail = w.site.walks.find((a) => a.trail === 'Abbey Walk')
    for (const x of [w.left + 5, w.right - 5]) {
      const top = rail.surface(x) + 10
      line(c.ink, x - 1, top, x - 1, w.surface(x), 3)
      line(c.wood, x, top, x, w.surface(x))
      disk(c.ink, x, top, 5)
      disk(c.grain, x, top, 2)
    }
    // A furled sail caught in loops of rope along a horizontal spar.
    for (let x = w.left; x <= w.right; x++) {
      const y = round(w.surface(x)),
        i = (x - w.left) % 21
      const h = round(3 * sin((i * Math.PI) / 21))
      d(c.ink, x, y - 1, 1, 11 + h)
      d(c.wood, x, y + 2, 1, 3)
      d(i < 2 ? c.ink : c.rope, x, y + 5, 1, 3 + h)
      if (i > 2) d(c.cloth, x, y + 5, 1, 1 + h)
      d(c.rim, x, y, 1, 2)
    }
    return
  }
  if (w.skin === 'chain') {
    const y = w.surface(w.left)
    for (let x = w.left + 5; x <= w.right; x += 12) {
      b.disk(c.ink, x, y + 5, 9, 6)
      b.disk(c.steel, x, y + 5, 7, 4)
      b.disk(c.dark, x, y + 5, 5, 2)
      b.d(c.iron, x - 8, y + 4, 6, 3)
    }
    b.d(c.rim, w.left, y, w.right - w.left + 1, 2)
    return
  }
  if (w.skin === 'wreck') {
    for (let x = w.left; x <= w.right; x++) {
      const y = round(w.surface(x)),
        i = x - w.left
      b.d(c.ink, x, y - 1, 1, 10)
      b.d(i % 22 === 0 ? c.shade : c.wood, x, y + 2, 1, 5)
      if (i % 22 === 3) b.d(c.rope, x, y + 4, 2, 2)
      b.d(c.rim, x, y, 1, 2)
    }
    return
  }
  if (w.skin === 'drift') {
    const { d, disk, line } = b
    for (let x = w.left; x <= w.right; x++) {
      const y = round(w.surface(x)),
        u = x - w.site.pool.seam
      const fall = round(4 + sin(0.04 * u + 2 * t) * 3)
      d('#194452', x, y - 1, 1, fall + 8)
      d('#499497', x, y + 2, 1, fall + 4)
      d('#bcf2bc', x, y, 1, 2)
      if ((u + round(19 * t)) % 43 === 0) d('#a8ddc3', x, y + 5, 5)
    }
    for (let x = w.left + 12; x < w.right - 8; x += 37) {
      const y = w.surface(x) + 17 + sin(x * 3 + t * 2) * 6
      disk('#83c2a8', x, y, 5, 2)
      line('#6d948e', x - 3, y, x - 8, y + 2 * sin(t * 5 + x), 2)
      d(c.cloth, x + 3, y - 1)
    }
    return
  }
  if (w.skin === 'truss' || (w.site.id === 'thumbnail' && w.skin === 'brass')) {
    const brass = w.skin === 'brass'
    for (let x = w.left; x <= w.right; x++) {
      const y = round(w.surface(x))
      const i = x - w.left
      b.d(c.ink, x, y - 1, 1, brass ? 13 : 7)
      b.d(c.rim, x, y, 1, 2)
      b.d(brass ? c.wood : c.iron, x, y + 2, 1, brass ? 8 : 4)
      if (brass) {
        b.d(c.grain, x, y + 7)
        if (i % 21 < 2) b.d(c.rope, x, y + 5, 1, 6)
      } else {
        b.d(c.ink, x, y + 23, 1, 6)
        b.d(c.steel, x, y + 24, 1, 2)
        b.d(c.iron, x, y + 5 + abs((i % 40) - 20), 2, 3)
      }
    }
    return
  }
  if (w.skin === 'bark') return limb(b, c, w)
  if (w.skin === 'glide') return decking(b, c, { ...w, skin: 'ice' }, w.site, t)
  if (w.skin !== 'ink' && w.skin !== 'glass') return decking(b, c, w, w.site, t)
  const { d, line } = b
  for (let x = w.left; x <= w.right; x++) {
    const y = round(w.surface(x)),
      u = x - w.left
    if (w.skin === 'glass') {
      const n = Math.min(w.fascia - 4, round(4 + abs(sin(u * 0.04)) * 12))
      d(c.ink, x, y, 1, n + 4)
      d(c.steel, x, y + 3, 1, n - 1)
      if (u % 38 < 7) d(c.ice, x, y + 3, 1, n - 2)
      if (u % 63 === 22) line(c.ice + 'a2', x, y + 3, x + 9, y + 12)
    } else {
      const h = 7 + round(sin(u * 0.11) * 2)
      d(c.ink, x, y, 1, h)
      if (u % 19 < 4) d(c.steel, x, y + 3, 1, 3)
      if (u % 71 === 14) d(c.ink, x, y + 4, 2, 9)
    }
    d(c.rim, x, y, 1, 2)
  }
}

export function journey(b, c, s, g, t, ox, W) {
  places(b, c, g, s, t, ox, W)
  const j = s.journey
  if (!j) return
  // The hoist runs on the far face of the bridge, behind the hanging sails.
  const hoist = s.id === 'sunset-lake'
  if (hoist) vehicles(b, c, g, s, t, ox, W)
  if (j.device) instrument(b, c, g, j, t)
  for (const w of j.layers) {
    if (w.living || w.left > ox + W + 36 || w.right < ox - 36) continue
    if (w.secret && !g.finds.has(w.secret)) {
      if (glint(b, c, w, t, true)) continue
      // Unlit facets, tracing marks or a shadow can hint at a direction.
      // None has an unbroken walking edge before it can catch a boot.
      if (!['glass', 'blank', 'crystal-caverns', 'frames'].includes(s.id)) continue
      for (let x = w.left; x < w.right; x += 23) {
        const y = w.surface(x) + 5 + sin(x + t * 2) * 3
        b.d(c.steel + 'b0', x, y, 3, 2)
        if (s.id === 'glass') b.line(c.steel + '52', x, y, x + 12, y + 19)
      }
      continue
    }
    if (!glint(b, c, w, t)) edge(b, c, w, t)
    const age = g.reduced ? Infinity : g.time - g.foundAt[w.secret]
    if (age < 1.5) {
      for (let i = 0; i < 18; i++) {
        const x = w.left + (w.right - w.left) * ((i * 0.387) % 1)
        const y = w.surface(x) - age * (13 + i * 1.9)
        b.d(c.light, x + sin(t * 5 + i) * 5, y, 2, 2)
      }
      const x = w.left + (w.right - w.left) * Math.min(1, age)
      halo(b.ctx, x, w.surface(x), 27, c.light)
    }
    if (w.opens) {
      const x = round((w.left + w.right) / 2)
      const y = w.surface(x)
      if (g.finds.has(w.opens)) {
        if (s.id === 'crystal-caverns' || s.id === 'glass') {
          halo(b.ctx, x, y + 12, 36, c.light)
          b.disk(c.ice, x, y + 8, 4)
        }
      } else if (s.id === 'crystal-caverns' || s.id === 'blank') {
        for (let i = 0; i < 5; i++) b.d(c.cloth, x + i * 5 - 11, y + 4, 2, 4 + sin(t * 4 + i) * 3)
      }
    }
  }
  if (!hoist) vehicles(b, c, g, s, t, ox, W)
}
