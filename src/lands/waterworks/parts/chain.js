import { ink } from '../../../art/brush.js'
import { chain } from '../../kit/parts/rides/art.js'
import { size } from '../../kit/tiles.js'

// A chain through a hole in the floor. Above the hole two bent rails hold it, like those of a pool.
const brass = { light: '#ed965b', face: '#a85c50', dark: '#6d3945', deep: '#3a2530' }
const long = (it, w) => (w.meets(it) ? it.h : 0)

const kind = {
  always: true,
  layer: -1,
  start: (it, w) => (it.end = it.y - it.h + long(it, w)),
  rope: (it) => (it.end > it.y - it.h + size ? [it.x, it.y - it.h, Math.round(it.end)] : null),
  step(it, w, dt) {
    const goal = it.y - it.h + long(it, w)
    if (goal > it.end && it.end === it.y - it.h) w.noise('chain', it.x, it.end)
    it.end = Math.min(goal, it.end + 300 * dt)
  },
  paint(it, b) {
    const top = it.y - it.h
    for (const side of [-1, 1]) {
      const x = it.x + side * it.half
      b.d(ink, x - 2, top + 2, 5, it.rail)
      b.d(brass.light, x - 1, top + 2, 2, it.rail)
      b.d(brass.dark, x + 1, top + 2, 1, it.rail)
    }
    b.d(ink, it.x - it.half - 2, top - 2, 2 * it.half + 5, 6)
    b.d('#ffcc87', it.x - it.half - 1, top - 1, 2 * it.half + 3, 1)
    b.d(brass.face, it.x - it.half - 1, top, 2 * it.half + 3, 3)
    if (it.end > top + 8) chain(b, it.x, top + 2, Math.round(it.end), 0, brass)
    else {
      b.disk(ink, it.x, top + 9, 8)
      b.disk(brass.face, it.x, top + 9, 7)
      b.disk(brass.light, it.x, top + 8, 5)
      b.disk(ink, it.x, top + 9, 3)
    }
  },
}

/**
 * `tall` squares from its rails to its end, `rail` how many of them stand above the floor, `wide` the hole.
 * Its square is the one where it ends. With `when` it hangs rolled up until the signal is on.
 */
export const through = ({ tall, rail = 2, wide = 2, ...more }) => ({
  kind,
  w: 6,
  h: tall * size,
  rail: rail * size - 2,
  half: (wide * size) / 2 + 3,
  dx: wide % 2 ? 0 : size / 2,
  free: true,
  ...more,
})
