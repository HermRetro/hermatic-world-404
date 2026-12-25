import { gold } from '@hermretro/hermatic-engine/rendering/batch'
import { emit } from '../../../../lighting/lights.js'
import { faceOf } from './great-hole.js'

// Half of the moon has no hole on the road. Set down by the fire at the shore it rises by itself, farther
// and farther away. By day it lies in the grass and waits for the evening.
const long = 8
const R = Math.round
const night = (hour) => hour === undefined || hour >= 19 || hour < 5

/** `it.rise.up` goes from 0 to 1. Then it is a part of the sky. */
export function moonrise(it, w, dt) {
  const { rise } = it
  if (w.hero.ride || !night(w.hour?.())) return
  rise.spent += dt
  rise.up = Math.min(1, Math.max(0, rise.spent - 0.8) / long)
  if (rise.up < 1) return
  it.rise = null
  w.company.delete(it)
}

moonrise.paint = (it, b, w) => {
  const { up } = it.rise
  const n = R(80 - 56 * Math.sqrt(up))
  const x = R(it.x + 150 * up * up)
  const y = R(it.y - 40 - 420 * up * up * (3 - 2 * up))
  // As it leaves, less and less of it is seen through the evening air.
  const { ctx } = b
  ctx.save()
  ctx.globalAlpha = up > 0.8 ? (1 - up) / 0.2 : 1
  ctx.drawImage(faceOf(it.art), x - (n >> 1), y - (n >> 1), n, n)
  ctx.restore()
  emit(ctx, x, y, 60 + n, gold, 0.5 * (1 - up))
}

/** How far the half has risen, for whoever paints the moon: null when it is not on its way. */
export const risen = (w) => {
  for (const it of w.company) if (it.rise) return it.rise.up
  return null
}
