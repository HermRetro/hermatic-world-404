import { emit } from '../../../lighting/lights.js'
import { groundAt } from '../../kit/behind/stage.js'
import { air, colOf, rowOf } from '../../kit/tiles.js'

/**
 * Anybody from the kit who lives far away, the other way up: with his feet at the ground of his layer, from below.
 * `where` is what every actor may say: `on`, `x`, `rooms`, `comes`, `id`.
 */
export const turned = ({ act, ...more }, where = {}) => ({
  ...more,
  ...where,
  act: {
    ...act,
    paint(it, b, s) {
      const twice = 2 * Math.round(groundAt(it, it.x))
      const { ctx } = b
      ctx.save()
      ctx.translate(0, twice)
      ctx.scale(1, -1)
      act.paint(it, b, {
        ...s,
        top: twice - s.bottom,
        bottom: twice - s.top,
        shine(x, y, radius, color, power = 1) {
          if (s.w.plane.bitsAt(colOf(x + s.dx), rowOf(twice - y + s.dy)) & air)
            emit(ctx, x, y, radius, color, power * it.shown)
        },
      })
      ctx.restore()
    },
  },
})
