import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import { brush } from '../../../art/brush.js'

/** A drawing made once, copied whole with `flat` or in upright strips with `strip`. */
export function sheet(w, h, paint, seed = 71) {
  let image = null
  const made = () => {
    if (!image) {
      image = canvas(w, h)
      paint(brush(image.getContext('2d'), seed), w, h)
    }
    return image
  }
  return {
    w,
    h,
    flat: (ctx, x, y) => ctx.drawImage(made(), Math.round(x), Math.round(y)),
    strip: (ctx, u, wide, x, y, shown) => ctx.drawImage(made(), u, 0, wide, h, x, y, shown, h),
  }
}
