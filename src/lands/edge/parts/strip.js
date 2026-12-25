import { emit } from '../../../lighting/lights.js'
import { toward } from '../../kit/parts/machinery.js'
import { still } from '../../kit/paint/decor.js'

// The landing place on top of the needle: a mat, a kettle, and a row of lamps that have waited for an evening
// that comes from the right side.
const R = Math.round
const ink = '#2b2b48'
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

const mat = still(52, 7, ({ d }) => {
  d(ink, 0, 1, 52, 6)
  d('#c57351', 1, 2, 50, 4)
  d('#e2915f', 1, 2, 50, 1)
  for (let x = 6; x < 48; x += 8) d('#ffcc87', x, 3, 4, 2)
  for (let x = 0; x < 52; x += 3) d(ink, x, 0, 1, 1)
})

const kind = {
  layer: -2,
  always: true,
  start: (it, w) => (it.lit = w.meets(it) ? many : 0),
  step(it, w, dt) {
    const was = Math.floor(it.lit)
    it.lit = toward(it.lit, w.meets(it) ? many : 0, dt * 2.4)
    if (Math.floor(it.lit) > was) w.noise('switch', it.x, it.y)
  },
  paint(it, b) {
    const x0 = R(it.x - it.w / 2)
    const y = R(it.y)
    mat(b.ctx, R(it.x) - 26, y - 4)
    for (let n = 0; n < many; n++) {
      const x = x0 + 4 + R((n * (it.w - 12)) / (many - 1))
      const on = it.lit > n + 0.5
      ;(on ? bright : dark)(b.ctx, x - 6, y - 19)
      if (on) emit(b.ctx, x, y - 14, 46, 0xffcc87, 0.9)
    }
  },
}
/** Its lamps burn while `when` holds, one after another. */
export const strip = (options) => ({ kind, id: 'strip', era: 'now', w: 136, h: 20, ...options })
