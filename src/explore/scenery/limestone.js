import { drift } from '../../lands/kit/paint/raster.js'
import { blend } from './palettes.js'

const { round, abs, sin, max } = Math

// Layers of mineral accrete around a leak. Leave the surrounding stone
// undisturbed so the occasional bead of water has room to catch the light.
export function dripstone(b, p, move, x, tip, width, floor = null) {
  const line = blend(p.far, p.rim, 0.24)
  const shade = blend(p.near, p.mid, 0.48)
  const body = blend(p.mid, p.far, 0.36)
  for (let i = -width; i <= width; i++) {
    const d = abs(i) / width
    const tooth = Math.max(0, 1 - abs(drift((x + i) * 0.08, 2) * 2 - 1) * 1.8)
    const base = round(-24 + (tip + 24) * (1 - d ** 0.6) * 0.62)
    const depth = round((tip + 24) * max((1 - d) ** 12, tooth * 0.65 * (1 - d)) * 0.38)
    const y = base + depth
    b.d(shade, x + i, -86, 1, base + 86)
    b.d(p.mid, x + i, base - 19, 1, depth + 19)
    b.d(body, x + i, y - 1 - depth * 0.61, 1, 1 + depth * 0.61)
    if (depth > 4) b.d(line, x + i, y - 1)
  }
  if (!floor) return
  move((b, t) => {
    const u = (t * 0.24 + x + 500 + sin(x) * 0.3) % 1
    if (u < 0.68) {
      b.d(p.rim, x - 1, tip - 2, 2, u * 6)
    } else if (u < 0.87) {
      const fall = (u - 0.68) / 0.19
      b.d(p.rim, x - 1, tip + fall ** 2 * (floor - tip), 2, 2 + 4 * fall)
    } else {
      const age = (u - 0.87) / 0.13
      b.ctx.globalAlpha = (1 - age) * 0.66
      b.d(p.rim, x - 14 * age, floor, 28 * age)
      b.ctx.globalAlpha = 1
    }
  })
}
