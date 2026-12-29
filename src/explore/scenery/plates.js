import { brush } from '../../art/brush.js'
import { blend } from './palettes.js'

// Paint a section of one of the original artists' procedural drawings at
// its native resolution. These are the live sources, independent of the
// puzzle state, actors and room masks that originally framed them.
export function plate(b, p, art, x, y, { left = -432, right = 432, edge = null, ink = null } = {}) {
  const colors = new Map()
  let color
  const context = {
    set fillStyle(value) {
      color = value
    },
    fillRect(u, v, w, h) {
      if (u + x >= right || u + x + w <= left || v + y >= 382 || v + y + h <= -88 || w <= 0 || h <= 0)
        return
      const a = Math.max(u + x, left),
        z = Math.min(u + x + w, right)
      if (!colors.has(color)) {
        const day = ink?.(color) ?? color
        colors.set(color, p.night ? blend(day, '#101a3c', 0.39) + day.slice(7) : day)
      }
      const pigment = colors.get(color)
      if (!edge) b.d(pigment, a, v + y, z - a, h)
      else for (let i = a; i < z; i++) b.d(pigment, i, v + y + edge(i), 1, h)
    },
  }
  const work = art.paint(brush(context, 4711 + (art.seed ?? 0)))
  if (work)
    for (const _ of work) {
      /* finish this cached layer before drawing it */
    }
}
