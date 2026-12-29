import { emit } from '../../../lighting/lights.js'
import { toward } from '../../kit/numbers.js'
import { still } from '../../kit/paint/decor.js'

// The landing place on top of the needle: a mat, a kettle, and a row of lamps that have waited for an evening
// that comes from the right side.
const R = Math.round
const ink = '#2b2b48'
// Two beacons, with four little lights stitched along the edge of the mat.
const many = 6

const lamp = (lit) =>
  still(12, 20, ({ d }) => {
    d(ink, 1, 16, 10, 4)
    d('#7c7290', 2, 17, 8, 2)
    d(ink, 4, 8, 4, 9)
    d('#a998ab', 5, 8, 1, 8)
    d(ink, 1, 0, 10, 10)
    d(lit ? '#ffcc87' : '#524d6d', 2, 1, 8, 8)
    d(lit ? '#fff3bb' : '#7c7290', 3, 2, lit ? 6 : 2, lit ? 5 : 2)
  })
const [dark, bright] = [lamp(false), lamp(true)]

const kind = {
  layer: 0,
  always: true,
  start: (it, w) => (it.lit = w.meets(it) ? many : 0),
  step(it, w, dt) {
    const was = Math.floor(it.lit)
    it.lit = toward(it.lit, w.meets(it) ? many : 0, dt * 2.4)
    if (Math.floor(it.lit) > was) w.noise('switch', it.x, it.y)
  },
  paint(it, b) {
    const x0 = R(it.x)
    const y = R(it.y)
    for (let n = 0; n < many; n++) {
      const on = it.lit > n + 0.5
      if (n > 0 && n < many - 1) {
        b.d(on ? '#fff3bb' : '#7c5a68', x0 - 26 + 10 * n, y - 2, 3, 2)
        continue
      }
      const x = x0 + (n === 0 ? -66 : 61)
      ;(on ? bright : dark)(b.ctx, x, y)
      if (on) emit(b.ctx, x, y - 14, 46, 0xffcc87, 0.9)
    }
  },
}
/** Its lamps burn while `when` holds, one after another. */
export const strip = (options) => ({ kind, id: 'strip', era: 'now', w: 136, h: 20, ...options })
