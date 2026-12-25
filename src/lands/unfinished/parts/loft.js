import { warm } from '@hermretro/hermatic-engine/rendering/batch'
import { cream, ink, peach } from '../../../art/brush.js'
import { emit } from '../../../lighting/lights.js'
import { done } from '../../kit/parts/finds/done.js'

const size = 16
const R = Math.round

// As the land remembers it, so that whoever was saved in there has a floor from the first moment.
const both = ({ between, land }) =>
  between.every((name) => land.kept.fills.some((one) => one.startsWith(name + '<')))

// A room between two towers, lit by somebody. Each of them alone has only its picture; once both are real it has a
// floor to stand on, a wall at its far end, and the door of the other tower to come in by. Whoever has been inside
// finds two lights burning there from then on, whichever tower stands.
const kind = {
  always: true,
  layer: 0,
  start(it) {
    it.there = both(it)
  },
  step(it, w) {
    const real = both(it)
    const { hero: h } = w
    // The wall waits until she is out of its way.
    if (real && !it.there && Math.abs(h.x - it.x - it.far) < 16) return
    it.there = real
    const inside = h.x > it.x + 8 && h.x < it.x + it.far && h.y <= it.y && h.y > it.y - it.high
    if (real && inside && h.ground) done(w, it, { x: it.x + it.far / 2, y: it.y - 30 })
  },
  box(it) {
    if (!it.there) return null
    const [left, right] = [it.x - size / 2, it.x + it.far]
    return [
      { left, right, top: it.y, bottom: it.y + 6, ledge: true },
      { left: right, right: right + 4, top: it.y - it.high, bottom: it.y + 6 },
    ]
  },
  light: (it) => ({ x: it.x + 60, y: it.y - 24, radius: 70 }),
  paint(it, b, w) {
    if (it.there) room(it, b)
    else windowOf(it, b)
    const kept = w.kept(it)
    if (kept && !it.there) lamp(b, R(it.x) + 22, it.y - 22)
    emit(b.ctx, it.x + 60, it.y - 24, 58, warm, it.there ? 0.9 : 0.6)
    if (kept) emit(b.ctx, it.x + 22, it.y - 20, 46, warm, 0.8)
  },
}

function room(it, { d }) {
  const [x, y] = [R(it.x - size / 2), it.y]
  const wide = it.far + size / 2
  d(ink, x, y - 1, wide, 7)
  d('#9f514b', x, y, wide, 4)
  d(peach, x, y, wide, 1)
  d(ink, x + wide - 1, y - it.high + 6, 6, it.high)
  d('#9f514b', x + wide, y - it.high + 7, 4, it.high - 2)
  d(peach, x + wide, y - it.high + 7, 1, it.high - 2)
}

// The one window in all these lines with somebody's light behind it.
function windowOf(it, { d }) {
  const [x, y] = [R(it.x - size / 2) + 48, it.y - 32]
  d(ink, x - 1, y - 1, 34, 24)
  d('#ed965b', x, y, 32, 22)
  d(peach, x, y, 32, 11)
  d(cream, x + 3, y + 2, 7, 3)
  d(ink, x + 15, y, 2, 22)
  d(ink, x, y + 11, 32, 1)
  d('#fff3bb', x - 2, y + 22, 36, 1)
}
function lamp({ d }, x, y) {
  d(ink, x - 7, y - 7, 14, 14)
  d('#ed965b', x - 6, y - 6, 12, 12)
  d(peach, x - 6, y - 6, 12, 6)
  d(ink, x, y - 6, 1, 12)
}

/** `between` the two towers; `wide` and `high` in squares, counted from its square to the right and up. */
export const loft = ({ between, wide, high, ...more }) => ({
  sets: 'loft',
  ...more,
  between,
  far: wide * size - size / 2,
  high: high * size,
  free: true,
  kind,
})
