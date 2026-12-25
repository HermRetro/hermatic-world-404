import { ink, peach } from '../../../art/brush.js'

// The end of a row of boards that lies over the head of a ramp. Whoever comes along above goes straight on, and with
// Down she drops through it onto the ramp like through any other board.
const R = Math.round

const kind = {
  layer: -1,
  box(it) {
    const [left, top] = [R(it.x - it.w / 2), R(it.y)]
    return { left, right: left + it.w, top, bottom: top + 6, ledge: true }
  },
  paint(it, { d }) {
    const [x, y] = [R(it.x - it.w / 2), R(it.y)]
    d(ink, x, y - 1, it.w, 9)
    d('#6d3945', x, y, it.w, 7)
    d('#9f514b', x, y, it.w, 5)
    d('#c57351', x + 2, y, 12, 4)
    d(peach, x, y, it.w, 1)
    d(ink, x + it.w - 4, y + 2, 1, 1)
  },
}

/** `w` how long it is, in pixels. It lies with its upper side on the foot of its square. */
export const plank = (options = {}) => ({ kind, w: 24, h: 0, drop: true, free: true, ...options })
