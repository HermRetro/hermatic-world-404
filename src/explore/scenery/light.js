import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import { brush } from '../../art/brush.js'

// Spread light gently across many pixel rings. A moving light and its
// reflected image reuse the same stamp, including in the native player.
const lights = new Map()
export function halo(ctx, x, y, r, color) {
  const id = color + r
  let image = lights.get(id)
  if (!image) {
    image = canvas(2 * r + 1, 2 * r + 1)
    const { disk } = brush(image.getContext('2d'))
    const n = Math.min(32, r)
    for (let i = 0; i < n; i++) {
      const f = (i + 0.5) / n
      const alpha = Math.round(((r > 48 ? 155 : 204) * f * f) / n)
      if (alpha)
        disk(color + alpha.toString(16).padStart(2, '0'), r, r, Math.max(1, Math.round(r * (1 - f))))
    }
    if (lights.size >= 128) lights.delete(lights.keys().next().value)
    lights.set(id, image)
  }
  ctx.drawImage(image, Math.round(x) - r, Math.round(y) - r)
}
