import { emit } from '../../../lighting/lights.js'
import { dimmed } from '../parts/lamp-behind.js'

// When the big lamp goes out, everything that is only drawn turns out to have kept some of its light.
const every = 74
const spots = new WeakMap()

/** Places along the lines of a drawing, no two of them close together, in pixels from its foot. */
function spotsOf(outline) {
  const known = spots.get(outline)
  if (known) return known
  const list = []
  for (const line of outline.lines)
    for (let n = 1; n < line.length; n++) {
      const [[x, y], [X, Y]] = [line[n - 1], line[n]]
      const steps = Math.max(1, Math.round(Math.hypot(X - x, Y - y) / 30))
      for (let i = 0; i <= steps; i++) {
        const [u, v] = [x + ((X - x) * i) / steps, y + ((Y - y) * i) / steps]
        if (list.every(([a, b]) => Math.hypot(a - u, b - v) > every)) list.push([u, v])
      }
    }
  spots.set(outline, list)
  return list
}

export function afterglow(ctx, { land, w, ox, oy, W, H }) {
  const dim = dimmed(w, land)
  if (dim < 0.05) return
  for (const it of land.things) {
    if (!it.kind.outline || it.gone || !w.here(it, false)) continue
    for (const [u, v] of spotsOf(it)) {
      const [x, y] = [it.homeX + u, it.homeY + v]
      if (x < ox - 60 || x > ox + W + 60 || y < oy - 60 || y > oy + H + 60) continue
      emit(ctx, x, y, 58, '#5b9bd5', 0.75 * dim)
    }
  }
}
