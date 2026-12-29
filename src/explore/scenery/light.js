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

// Light shafts have two straight edges. Follow them from the same ends
// as hull(), keeping its pixel rounding and the order of translucent spans.
export function shaft(ctx, bounds, color, top, bottom, a, b, c, d) {
  const first = Math.max(top, bounds?.top ?? top)
  const last = Math.min(bottom, bounds?.bottom ?? bottom)
  ctx.fillStyle = color
  for (let y = first; y < last; y++) {
    const left = Math.round(d + ((y - bottom) * (a - d)) / (top - bottom))
    const right = Math.round(b + ((y - top) * (c - b)) / (bottom - top))
    ctx.fillRect(left, y, Math.max(1, right - left), 1)
  }
}
