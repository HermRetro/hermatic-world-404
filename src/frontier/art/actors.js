import { brush } from '../../art/brush.js'
import { animals } from './actors/animals.js'
import { vehicles } from './actors/vehicles.js'

// All drawings face right. Keep the pivot on the ground, even while breathing or banking.
function draw(ctx, paint, x, y, dir, t, distance = 0) {
  if (!paint) return
  ctx.save()
  ctx.translate(Math.round(x), Math.round(y))
  ctx.scale(dir, 1)
  paint(brush(ctx), t, distance)
  ctx.restore()
}

// A few stretches of quiet shore and sheltered ground provide habitat.
// Day and night species occupy different hours, with no action affordance.
const habitat = {
  coast: { x: 207, range: 3, night: false },
  shore: { x: 310, range: 15, night: false },
  drowned: { x: 427, range: 7, night: true },
  amber: { x: 198, range: 6, night: false },
  root: { x: 302, range: 19, night: true },
  cloud: { x: 208, range: 2, night: false },
  glass: { x: 180, range: 3, night: true },
  basin: { x: 418, range: 4, night: true },
}

export function wildlife(ctx, f, hero) {
  const home = habitat[f.id]
  if (!home || f.night !== home.night || home.x + 45 < f.ox || home.x - 45 > f.ox + f.W) return
  const u = f.t / 2 + home.x
  const x = Math.round(home.x + home.range * Math.sin(u))
  const near = Math.abs(hero.x - x) < 56
  const dir = near ? Math.sign(hero.x - x) || 1 : Math.cos(u) > 0 ? 1 : -1
  draw(ctx, animals[f.id], x - f.ox, f.ground(x), dir, f.t)
}

export function transport(ctx, mode, x, y, dir, t, distance = 0) {
  draw(ctx, vehicles[mode], x, y, dir, t, distance)
}
