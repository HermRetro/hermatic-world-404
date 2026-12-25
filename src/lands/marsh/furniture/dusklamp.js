import { emit } from '../../../lighting/lights.js'
import { still } from '../../kit/paint/decor.js'
import { dusky } from '../parts/sight.js'

// A lamp of the marsh burns from dusk to dawn, and in fog at any hour.
const flash = 1.2

const kind = {
  layer: -2,
  start(it, w) {
    it.level = Number(it.burns(it, w))
  },
  step(it, w, dt) {
    const goal = Number(it.burns(it, w))
    it.level += Math.max(-dt * flash, Math.min(dt * flash, goal - it.level))
  },
  light: (it) =>
    it.level > 0.1 ? { x: it.x + it.glass.x, y: it.y + it.glass.y, radius: it.radius * it.level } : null,
  paint(it, b, w, t) {
    const { ctx } = b
    const before = ctx.globalAlpha
    if (it.level < 1) it.dead(ctx, it.x, it.y)
    if (it.level > 0.02) {
      ctx.globalAlpha = before * it.level
      it.live(ctx, it.x, it.y)
      ctx.globalAlpha = before
      emit(ctx, it.x + it.glass.x, it.y + it.glass.y, it.radius, it.color, it.level)
    }
    it.also?.(it, b, w, t)
  },
}

/**
 * `paint(b, w, h, lit)` draws it in its own pixels, foot at (w / 2, h), once lit and once out. `glass` is where
 * the light sits, counted from the foot. `burns(it, w)` says when, if not from dusk to dawn; `also` draws what
 * moves on it.
 *
 * @param {{ paint: Function, w: number, h: number, glass: { x: number, y: number }, radius?: number,
 *   color?: string, burns?: Function, [more: string]: any }} options
 */
export const duskLamp = ({ paint, w, h, glass, radius = 92, color, burns, ...more }) => ({
  kind,
  w,
  h,
  glass,
  radius,
  color,
  burns: burns ?? ((it, world) => dusky(it.land, world)),
  dead: still(w, h, (b, u, v) => paint(b, u, v, false)),
  live: still(w, h, (b, u, v) => paint(b, u, v, true)),
  ...more,
})

/** A house of glass with a flame in it: `x`, `y` its upper left corner, `wide` and `tall` the glass. */
export function glasshouse({ d }, x, y, wide, tall, lit) {
  d('#11172f', x - 1, y - 1, wide + 2, tall + 2)
  d(lit ? '#ff994c' : '#2b3050', x, y, wide, tall)
  d(lit ? '#ffdf85' : '#3a4a5c', x + 2, y + 1, wide - 4, tall - 2)
  d(lit ? '#fff9e0' : '#5f7a80', x + (wide >> 1) - 1, y + 2, lit ? 3 : 1, tall - 4)
  d('#11172f', x + (wide >> 1), y, 1, 2)
  d(lit ? '#fff3bb' : '#8da0c0', x, y + 1, 1, tall >> 1)
}
