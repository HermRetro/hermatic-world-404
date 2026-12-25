import { size } from '../../kit/tiles.js'
import { span } from '../../kit/parts/movers/machinery.js'

const ink = '#0e1530'
const R = Math.round

const bars = {
  layer: -1,
  box: (it) => ({
    left: it.x - it.w / 2,
    right: it.x + it.w / 2,
    top: it.y - size,
    bottom: it.y - size + 9,
  }),
  paint(it, b) {
    const [left, top] = [R(it.x - it.w / 2), it.y - size]
    b.d(ink, left - 4, top, it.w + 8, 10)
    b.d('#605878', left - 3, top + 1, it.w + 6, 7)
    b.d('#e4f0f5', left - 3, top, it.w + 6, 1)
    // What is below can be seen and heard through it.
    for (let x = left + 1; x < left + it.w - 3; x += 7) b.d('#1f3f63', x, top + 2, 4, 5)
    for (const x of [left - 3, left + it.w]) b.d('#a9a2c0', x, top + 1, 3, 7)
  },
}

/** An iron grate in a floor: water goes through, nobody else does. Its square is one of the floor itself. */
/** @param {any} [options] */
export const grate = ({ wide = 3, ...more } = {}) => ({
  kind: bars,
  h: size,
  free: true,
  ...more,
  ...span(wide, more),
})
