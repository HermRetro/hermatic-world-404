import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import { brush } from '../../../art/brush.js'
import { emit } from '../../../lighting/lights.js'

/**
 * A drawing that is made once and then only copied. `paint(b)` works in its own
 * pixels, with the middle of its foot at (w / 2, h).
 */
export function still(w, h, paint, seed = 71) {
  let image = null
  return (ctx, x, y) => {
    if (!image) {
      image = canvas(w, h)
      paint(brush(image.getContext('2d'), seed), w, h)
    }
    ctx.drawImage(image, Math.round(x - w / 2), Math.round(y - h))
  }
}

/**
 * Something that only stands there: furniture, a tree, a heap of books.
 * `light` gives it a glow, `live` draws whatever moves on top of it.
 */
export function decor({ w, h, paint, layer = -2, light = null, live = null, seed = 71 }) {
  const draw = still(w, h, paint, seed)
  return {
    layer,
    light:
      light &&
      ((it) => ({ x: it.x + (light.x ?? 0), y: it.y + light.y, radius: light.radius, hot: light.hot })),
    paint(it, b, w, t) {
      draw(b.ctx, it.x, it.y)
      if (light)
        emit(b.ctx, it.x + (light.x ?? 0), it.y + light.y, light.radius, light.color, light.power)
      live?.(it, b, w, t)
    },
  }
}
