import { ink, peach } from '../../../art/brush.js'

const size = 16

// A room between two towers. Each of them alone has only its picture; once both are real it has a floor to stand on,
// a wall at its far end, and the door of the other tower to come in by.
const kind = {
  always: true,
  layer: 0,
  start(it) {
    it.there = false
  },
  step(it, w) {
    const { things } = it.land
    const both = it.between.every((name) => things.some((one) => one.name === name && one.real))
    // The wall waits until she is out of its way.
    if (both && !it.there && Math.abs(w.hero.x - it.x - it.far) < 16) return
    it.there = both
  },
  box(it) {
    if (!it.there) return null
    const [left, right] = [it.x - size / 2, it.x + it.far]
    return [
      { left, right, top: it.y, bottom: it.y + 6, ledge: true },
      { left: right, right: right + 4, top: it.y - it.high, bottom: it.y + 6 },
    ]
  },
  paint(it, { d }) {
    if (!it.there) return
    const [x, y] = [Math.round(it.x - size / 2), it.y]
    const wide = it.far + size / 2
    d(ink, x, y - 1, wide, 7)
    d('#9f514b', x, y, wide, 4)
    d(peach, x, y, wide, 1)
    d(ink, x + wide - 1, y - it.high + 6, 6, it.high)
    d('#9f514b', x + wide, y - it.high + 7, 4, it.high - 2)
    d(peach, x + wide, y - it.high + 7, 1, it.high - 2)
  },
}

/** `between` names of the two towers; `wide` and `high` in squares, counted from its square to the right and up. */
export const loft = ({ between, wide, high, ...more }) => ({
  ...more,
  between,
  far: wide * size - size / 2,
  high: high * size,
  free: true,
  kind,
})
