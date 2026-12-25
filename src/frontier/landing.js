import { jetty } from './routes.js'
import { lamp, waymark } from './art/ground.js'
import { brush, cream } from '../art/brush.js'
export function landing(ctx, ox, oy, ground, t) {
  const x = jetty - ox
  if (x < -60 || x > ctx.canvas.width + 60) return
  const b = brush(ctx),
    left = ground(jetty - 12) - oy,
    right = ground(jetty + 9) - oy
  lamp(b, x - 12, left, true, t)
  waymark(b, x + 9, right, -1, true)
  b.line('#ffb96f', x - 11, left - 44, x + 8, right - 33)
  for (let i = 0; i < 3; i++) {
    const rise = (i * 6 + 3) / 19
    b.d(i === 1 ? cream : '#ff8452', x - 8 + i * 6, left - 44 + (right - left + 11) * rise, 4, 6)
  }
}
