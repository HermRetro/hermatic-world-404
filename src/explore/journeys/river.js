import { clamp } from '@hermretro/hermatic-engine/core/math'

export const shoal = 'root-river-shoal'

export function joinPool(fen, pine) {
  const seam = pine.left
  const pool = { left: seam - 231, right: seam + 103, top: pine.surface(seam), seam, trail: pine.trail }
  for (const w of [fen, pine]) w.site.pool = w.pool = pool
}
export function riverbed(pool, x) {
  const f = (x - pool.left) / (pool.right - pool.left)
  return pool.top + Math.round(67 + 97 * Math.sin(Math.PI * f) ** 0.55)
}
export function inRiver(g) {
  const q = g.site.pool
  if (q && g.trail === q.trail && g.hero.y > q.top && g.hero.x >= q.left && g.hero.x <= q.right) return q
}
export function dive(ground, x) {
  const q = ground.pool
  return q && x > q.left + 12 && x < q.right - 12
}

// Stay in the pool even if the swimmer is changing district on this
// tick. W or a jump clears the pier. Saving at depth remembers dry feet.
export function swim(g, q) {
  const h = g.hero
  if (h.y <= q.top) return
  h.x = clamp(h.x, q.left + 11, q.right - 11)
  const bottom = riverbed(q, h.x) - 5
  if (h.y > bottom) {
    h.y = h.lastFloor = bottom
    h.vy = 0
  }
  if (h.y > q.top + 107 && Math.abs(h.x - q.seam + 14) < 41 && !g.finds.has(shoal)) {
    g.finds.add(shoal)
    g.foundAt[shoal] = g.time
    return true
  }
}

export function bank(b, w, x, depth) {
  const q = w.pool
  if (!q || x < q.left || x > q.right) return false
  const bed = riverbed(q, x)
  b.d('#101327', x, bed, 1, depth - bed)
  b.d('#1e3c4a', x, bed, 1, 7)
  b.d('#53938a', x, bed, 1, 2)
  // A slatted fishing jetty. Gaps in the submerged timbers suggest
  // the water below without breaking the continuous walking edge.
  b.d('#142236', x, q.top, 1, 7)
  b.d('#b1cd87', x, q.top, 1, 2)
  if ((x - q.seam) % 16 !== 0) b.d('#52796c', x, q.top + 2, 1, 3)
  return true
}
