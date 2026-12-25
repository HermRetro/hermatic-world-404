import { sense } from '../../body.js'

// Up and down for things. `it.turned` says that a body falls upwards; `w.turn` changes it. Whatever its
// side, `it.y` stays the lower edge of a thing on the picture and `it.y - it.h` the upper one: a turned
// load stands on its upper edge. So whoever only asks where a thing is need not know about any of this.

/** Whether what she carries falls the other way than she does. Such a load bears her up. */
export const lightens = (w, h) => !!w.carried && sense(w.carried) !== sense(h)

/** Paints a thing upside down in the very place it takes up. `paint` draws as if it stood upright. */
export function upended(it, b, paint) {
  const { ctx } = b
  ctx.save()
  ctx.translate(0, 2 * Math.round(it.y) - it.h)
  ctx.scale(1, -1)
  paint()
  ctx.restore()
}
