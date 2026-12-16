import { brush } from '../../brush.js'
import { residents } from './actors/residents.js'
import { animals } from './actors/animals.js'
import { vehicles } from './actors/vehicles.js'

// All drawings face right. Keep the pivot on the ground, even while breathing or banking.
function draw(ctx, paint, x, y, dir, t, active) {
  if (!paint) return
  ctx.save()
  ctx.translate(Math.round(x), Math.round(y))
  ctx.scale(dir, 1)
  paint(brush(ctx), t, active)
  ctx.restore()
}

export function resident(ctx, id, x, y, dir, t, restored) {
  draw(ctx, residents[id], x, y, dir, t, restored)
}

export function companion(ctx, id, x, y, dir, t, friendly) {
  draw(ctx, animals[id], x, y, dir, t, friendly)
}

export function transport(ctx, mode, x, y, dir, t) {
  draw(ctx, vehicles[mode], x, y, dir, t, false)
}
