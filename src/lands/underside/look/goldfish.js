// A goldfish lives in the moon. At first it is a small shadow in there; every time she comes back to this land it has
// grown. The sixth time it is as large as the moon and has nowhere left to turn, and after that the moon is empty.
const R = Math.round
const [shadow, scale, fin] = ['#c3695c', '#a9545a', '#dd8160']
const lengths = [16, 28, 46, 74, 112, 196]
const r = 87

/** How long it is on this visit, 0 once it has moved out. */
export const grown = (visit) => lengths[Math.max(1, visit) - 1] ?? 0
/** From this visit on it is out there, beside something larger than itself. */
export const leaves = lengths.length + 2

/** It turns to her, the slower the larger it is. */
export function faces(it, w, dt) {
  const goal = w.hero.x < it.x ? -1 : 1
  const step = (dt * 40) / (20 + grown(w.visits(it.land.id)))
  it.facing = Math.max(-1, Math.min(1, (it.facing ?? goal) + goal * step))
}

// Its height so far from the nose, as a part of its length: the head blunt, the tail a wet sheet.
const trunk = (u) => (u < 0.74 ? 0.25 * Math.sin(Math.PI * (u / 0.8) ** 0.62) ** 0.8 : 0)
const sheet = (u) => (u > 0.66 ? 0.05 + 0.22 * ((u - 0.66) / 0.34) ** 0.8 : 0)

/** In the moon whose middle is `cx`, `cy`. */
export function goldfish(it, { ctx, d }, w, t, cx, cy) {
  const long = grown(w.visits(it.land.id))
  if (!long) return
  // Whoever is turning is seen from the front for a moment, and is never thinner than that.
  const side = (it.facing ?? 1) < 0 ? -1 : 1
  const wide = Math.max(0.3, Math.abs(it.facing ?? 1))
  const room = Math.max(0, r - 12 - long * 0.5)
  const x0 = cx + Math.sin(t * 0.11) * room * 0.7 + side * long * 0.5 * wide
  const y0 = cy + 18 * Math.min(1, room / 40) + Math.sin(t * 0.37) * 4
  const dots = (tone, x, y, width, high) => {
    // Nothing of it is outside its glass.
    const half = Math.sqrt(Math.max(0, r * r - (x - cx) ** 2))
    const [top, end] = [Math.max(y, cy - half), Math.min(y + high, cy + half)]
    if (end > top) d(tone, R(x), R(top), width, Math.max(1, R(end) - R(top)))
  }
  ctx.save()
  ctx.globalAlpha *= 0.62
  for (let n = 0; n < long * wide; n++) {
    const u = n / (long * wide)
    const x = x0 - side * n
    const y = y0 + Math.sin(t * 1.3 - u * 4) * u * long * 0.05
    const [body, tail] = [trunk(u) * long, sheet(u) * long]
    const back = u > 0.22 && u < 0.6 ? 0.1 * long * Math.sin(((u - 0.22) / 0.38) * Math.PI) : 0
    if (back) dots(fin, x, y - body - back, 1, back + 1)
    dots(tail > body ? fin : shadow, x, y - Math.max(body, tail), 1, 2 * Math.max(body, tail))
    if (long < 70 || tail > body) continue
    // From near the shadow has scales in rows, every second one half a scale on, and a gill that opens and shuts.
    const [along, row] = [(u * long) % 12, Math.floor((u * long) / 12)]
    const arc = 5 * Math.sin((along / 12) * Math.PI)
    if (u > 0.28)
      for (let v = -body + 4 + (row % 2) * 5; v < body - 8; v += 10) dots(scale, x, y + v + arc, 1, 1)
    const gill = 0.23 + 0.02 * Math.sin(t)
    if (u > gill - 0.05 && u < gill) {
      const from = Math.sqrt((gill - u) / 0.05) * body * 0.6
      for (const half of [-1, 1]) dots(scale, x, y + half * from, 1, 3)
    }
  }
  ctx.restore()
}
