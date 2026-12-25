import { crate } from '../../kit/parts/loads/crate.js'
import { drawArrow } from '../look/wheel.js'
import { wayOf } from './train.js'

// What else belongs to the train of the barrel: two belts on one pulley, and the crate in the floor before it.
const R = Math.round
const ink = '#17101c'

/** A belt over two wheels, open or crossed, with stitches in it that say how fast it goes. */
function belt(b, [x0, y0, r0], [x1, y1, r1], crossed, gone) {
  const long = Math.hypot(x1 - x0, y1 - y0)
  const [u, v] = [(x1 - x0) / long, (y1 - y0) / long]
  for (const side of [-1, 1]) {
    const far = crossed ? -side : side
    const from = [x0 - v * r0 * side, y0 + u * r0 * side]
    const to = [x1 - v * r1 * far, y1 + u * r1 * far]
    b.line(ink, ...from, ...to, 4)
    b.line('#7c443f', ...from, ...to, 2)
    for (let s = (((gone * side) % 12) + 12) % 12; s < long; s += 12)
      b.d(
        '#ffcc87',
        from[0] + ((to[0] - from[0]) * s) / long,
        from[1] + ((to[1] - from[1]) * s) / long,
        2,
        2,
      )
  }
}

// Both wheels turn the same way when they turn. One of the belts is crossed, and so the barrel does not.
const pulley = [124, 100]
export const gearbox = (it, b, w) => {
  const [x, y] = [R(it.x), R(it.y)]
  const [forward, back] = [wayOf(it, 'forward'), wayOf(it, 'back')]
  const gone = w.reduced ? 0 : w.time * 14
  const [p, q] = [x + pulley[0], y - pulley[1]]
  // The lower one turns in a slit.
  b.d(ink, x + 52, y - 1, 38, 4)
  b.d('#8a84a6', x + 52, y - 1, 38, 1)
  belt(b, [x + 71, y - 13, 5], [p, q, 11], true, back * gone)
  belt(b, [x + 71, y - 73, 5], [p, q, 11], false, forward * gone)
  b.disk(ink, p, q, 14)
  b.disk('#a8624a', p, q, 12)
  b.disk('#d98a52', p - 1, q - 1, 9)
  b.disk(ink, p, q, 4)
  // Beside it the plate that says where the front of the barrel goes.
  drawArrow(b, x + 98, y - 126, forward - back, true)
}

/** The crate that closes the hole. Somebody has sat on it so long that its lid remembers. */
export const lid = (more) => {
  const made = crate({
    live(it, b, w, t, x, y) {
      for (const u of [-7, 2]) {
        b.d(ink, x + u, y - 16, 5, 3)
        b.d('#dd9a62', x + u, y - 14, 5, 2)
        b.d('#ffe3a0', x + u, y - 14, 5, 1)
      }
    },
  })
  return { ...made, ...more }
}
