import { emit } from '../../../../lighting/lights.js'
import { ink, peach, cream, rose } from '../../../../art/brush.js'
import { flame, spread } from '../fire/flames.js'
import { still } from '../../paint/decor.js'

const stand = still(16, 26, ({ d }) => {
  d(ink, 1, 23, 14, 3)
  d('#8a7f9e', 2, 24, 12)
  d(peach, 2, 24, 5)
  d(ink, 6, 14, 4, 9)
  d(rose, 7, 14, 2, 9)
  d(ink, 3, 12, 10, 3)
  d('#8a7f9e', 4, 13, 8)
  d(peach, 4, 13, 3)
  d(ink, 5, 4, 6, 9)
  d('#e3b98f', 6, 5, 4, 7)
  d(cream, 6, 5, 2, 7)
  d('#fff9df', 6, 5, 4)
  d('#c08a6a', 9, 8, 1, 4)
  d(ink, 7, 2, 1, 2)
})

const kind = {
  layer: -1,
  returns: true,
  start(it, w) {
    it.lit = it.burns
    it.smoke = 0
    if (it.sets) w.set(it.land, it.sets, it.lit)
  },
  cold: (it) => !it.lit,
  kindle(it, w) {
    if (it.lit) return false
    burn(it, w, true)
    return true
  },
  hear(it, w, { name }) {
    if (name !== 'gust' || !it.lit) return
    burn(it, w, false)
    it.smoke = 1.2
    w.noise('fizzle', it.x, it.y - 22)
  },
  step(it, w, dt) {
    if (it.smoke > 0 && w.ticks % 10 === 0)
      w.puff({
        x: it.x,
        y: it.y - 25,
        vy: -26,
        spread: 4,
        wide: 1,
        count: 1,
        gravity: -8,
        life: 1,
        colors: ['#8993ae'],
      })
    it.smoke = Math.max(0, it.smoke - dt)
    if (it.lit && w.ticks % 60 === 0) spread(w, it.x, it.y - 27, 4, it)
  },
  light: (it) => (it.lit ? { x: it.x, y: it.y - 27, radius: 60, hot: true } : null),
  paint(it, b, w, t) {
    stand(b.ctx, it.x, it.y)
    if (!it.lit) return
    flame(b, it.x - 1, it.y - 23, 0.2, w.reduced ? 0 : t + it.homeX)
    emit(b.ctx, it.x, it.y - 27, 60, undefined, 1)
  },
}

function burn(it, w, on) {
  it.lit = on
  if (it.sets) w.set(it.land, it.sets, on)
}

/**
 * A candle for a draughty place: the wind of a bat colony (the call 'gust') blows it out, any flame lights it
 * again. The signal `sets` is on while it burns. `lit: false` starts it cold.
 */
export const taper = ({ lit = true, ...options } = {}) => ({
  kind,
  w: 14,
  h: 26,
  burns: lit,
  ...options,
})
