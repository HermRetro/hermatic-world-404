import { ink, violet, peach, cream } from '../../../../art/brush.js'
import { emit } from '../../../../lighting/lights.js'
import { still } from '../../paint/decor.js'
import { brass } from './tones.js'

const R = Math.round

const cage = still(13, 20, (b) => {
  b.d(ink, 3, 0, 7, 5)
  b.d(brass[1], 4, 0, 5, 4)
  b.d(peach, 4, 0, 5, 1)
  b.d(ink, 1, 4, 11, 13)
  b.d('#30365a', 2, 5, 9, 11)
  b.d(violet, 3, 6, 2, 7)
  b.d(ink, 2, 16, 9, 2)
  b.d(brass[2], 3, 17, 7, 1)
})

const lamps = {
  layer: -2,
  start(it, w) {
    it.lit = w.meets(it) ? it.count : 0
  },
  step(it, w, dt) {
    const goal = w.meets(it) ? it.count : 0
    const last = Math.floor(it.lit)
    // They come on one after the other, away from where the current enters.
    it.lit += Math.sign(goal - it.lit) * Math.min(Math.abs(goal - it.lit), dt * 6)
    if (Math.floor(it.lit) > last) w.noise('lamp', lampX(it, last), it.y - it.up)
  },
  light: (it) =>
    it.lit < 1
      ? null
      : Array.from({ length: Math.floor(it.lit) }, (_, n) => ({
          x: lampX(it, n),
          y: lampY(it),
          radius: 60,
        })),
  paint(it, b) {
    const { count, gap } = it
    const x = R(it.x)
    const y = lampY(it)
    const l = R(x - ((count - 1) * gap) / 2) - 8
    const wide = (count - 1) * gap + 16
    if (it.hang) b.d(ink, l, R(it.y) - 1, wide, 3)
    else {
      // The tube comes up out of the floor on the side where the current enters.
      const foot = it.from === 'right' ? l + wide - 3 : l
      b.d(ink, foot - 1, y - 13, 4, it.y - y + 13)
      b.d(brass[2], foot, y - 12, 2, it.y - y + 12)
      b.d(ink, l - 1, y - 14, wide + 2, 4)
      b.d(brass[2], l, y - 13, wide, 2)
      b.d(brass[0], l, y - 13, wide, 1)
    }
    for (let n = 0; n < count; n++) {
      const lx = lampX(it, n)
      if (it.hang) {
        b.d(ink, lx - 1, it.y, 3, y - it.y - 9)
        b.d(brass[2], lx, it.y, 1, y - it.y - 9)
      }
      cage(b.ctx, lx + 0.5, y + 10)
      if (it.lit >= n + 1) {
        b.d('#ed965b', lx - 4, y - 5, 9, 11)
        b.d('#ffba55', lx - 3, y - 4, 7, 9)
        b.d(cream, lx - 2, y - 2, 4, 5)
        emit(b.ctx, lx, y, 44, undefined, 0.9)
      }
      b.d(ink, lx, y - 5, 1, 11)
      b.d(ink, lx - 4, y, 9, 1)
    }
  },
}
const lampX = (it, n) =>
  R(it.x + ((it.from === 'right' ? it.count - 1 - n : n) - (it.count - 1) / 2) * it.gap)
const lampY = (it) => R(it.y + (it.hang ? it.drop : -it.up))

/**
 * A row of caged lamps that come on one after the other while `when` holds.
 * `count` lamps, `gap` px apart, `up` px above the floor on a brass tube; with `hang` they are
 * strung from the roof, `drop` px down. `from: 'right'` lights them the other way round.
 * @param {any} [options]
 */
export const fed = ({ when, count = 3, gap = 32, up = 52, drop = 26, from = 'left', ...more } = {}) => ({
  kind: lamps,
  when,
  count,
  gap,
  up,
  drop,
  from,
  w: count * gap,
  h: up,
  ...more,
})
