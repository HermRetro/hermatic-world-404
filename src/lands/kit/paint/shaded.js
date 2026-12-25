import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import { beginLights, shining } from '../../../lighting/lights.js'
import { darkness } from './dark.js'

// What stands before her is painted after the night has fallen over the picture. So that it is not as bright in a
// dark room as by day, it is painted on a sheet of its own, and the same night with the same holes falls on that.
// What shines there itself makes its own hole.

/** `(ctx, view, { lights, dark, color }, paint)`: paints with `paint(ctx)`, and darkens nothing but what that has drawn. */
export function shaded() {
  const night = darkness()
  let sheet
  return (ctx, { ox, oy }, { lights, dark, color }, paint) => {
    if (dark <= 0.02) return paint(ctx)
    const { width, height } = ctx.canvas
    if (sheet?.width !== width || sheet.height !== height) sheet = canvas(width, height)
    const own = sheet.getContext('2d')
    const lit = []
    beginLights(own, lit)
    own.clearRect(0, 0, width, height)
    own.save()
    own.imageSmoothingEnabled = false
    own.translate(-ox, -oy)
    paint(own)
    own.restore()
    own.globalCompositeOperation = 'source-atop'
    night(own, [...lights, ...lit], dark, color)
    own.globalCompositeOperation = 'source-over'
    ctx.drawImage(sheet, ox, oy)
    shining(ctx).push(...lit)
  }
}
