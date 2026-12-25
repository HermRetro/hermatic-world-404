import { once } from '../../kit/behind/marks.js'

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

/** It swims to the left, its nose at 0. From near the shadow has a gill, and scales in rows. */
const drawn = lengths.map((long) => {
  const middle = Math.ceil(long * 0.4)
  return once(long, 2 * middle, ({ d }) => {
    for (let n = 0; n < long; n++) {
      const u = n / long
      const [body, tail] = [trunk(u) * long, sheet(u) * long]
      const back = u > 0.22 && u < 0.6 ? 0.1 * long * Math.sin(((u - 0.22) / 0.38) * Math.PI) : 0
      if (back) d(fin, n, middle - body - back, 1, back + 1)
      d(tail > body ? fin : shadow, n, middle - Math.max(body, tail), 1, 2 * Math.max(body, tail))
      if (long < 70 || tail > body) continue
      const arc = 5 * Math.sin(((n % 12) / 12) * Math.PI)
      // Every second row begins half a scale on.
      if (u > 0.28)
        for (let v = -body + 4 + (Math.floor(n / 12) % 2) * 5; v < body - 8; v += 10)
          d(scale, n, middle + v + arc, 1, 1)
      if (u < 0.18 || u > 0.23) continue
      const from = Math.sqrt((0.23 - u) / 0.05) * body * 0.6
      for (const half of [-1, 1]) d(scale, n, middle + half * from, 1, 3)
    }
  })
})

/** In the moon whose middle is `cx`, `cy`. */
export function goldfish(it, { ctx }, w, t, cx, cy) {
  const visit = Math.max(1, w.visits(it.land.id))
  const long = grown(visit)
  if (!long) return
  const image = drawn[visit - 1]()
  // Whoever is turning is seen from the front for a moment, and is never thinner than that.
  const side = (it.facing ?? 1) < 0 ? -1 : 1
  const wide = Math.max(0.3, Math.abs(it.facing ?? 1))
  const room = Math.max(0, r - 12 - long * 0.5)
  const x0 = cx + Math.sin(t * 0.11) * room * 0.7 + side * long * 0.5 * wide
  const y0 = cy + 18 * Math.min(1, room / 40) + Math.sin(t * 0.37) * 4
  const { globalAlpha } = ctx
  ctx.globalAlpha = globalAlpha * 0.62
  for (let n = 0; n < long * wide; n++) {
    const u = n / (long * wide)
    const x = R(x0 - side * n)
    const y = R(y0 + Math.sin(t * 1.3 - u * 4) * u * long * 0.05) - image.height / 2
    // Nothing of it is outside its glass.
    const half = R(Math.sqrt(Math.max(0, r * r - (x - cx) ** 2)))
    const [top, end] = [Math.max(y, cy - half), Math.min(y + image.height, cy + half)]
    if (end > top) ctx.drawImage(image, R(u * long), top - y, 1, end - top, x, top, 1, end - top)
  }
  ctx.globalAlpha = globalAlpha
}
