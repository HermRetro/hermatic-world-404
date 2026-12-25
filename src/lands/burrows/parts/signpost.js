import { ink } from '../../../art/brush.js'
import { sign } from '../../kit/parts/notes/sign.js'
import { sprite, wood } from '../../kit/parts/rides/art.js'

const R = Math.round

// So nobody can read it, and it means the floor.
const leaning = sprite(64, 58, (b) => {
  b.d(ink, 29, 6, 7, 52)
  b.d(wood.dark, 30, 7, 5, 51)
  b.d(wood.face, 30, 7, 3, 51)
  b.d(wood.light, 30, 7, 1, 51)
  b.d(ink, 2, 11, 58, 21)
  for (let v = 0; v < 9; v++) b.d(ink, 0 - v / 2, 13 + v, 4, 17 - 2 * v)
  b.d(wood.face, 4, 12, 55, 19)
  b.d(wood.light, 4, 12, 55, 2)
  b.d(wood.dark, 4, 29, 55, 2)
  for (const [u, v, n] of [[12, 17, 9], [23, 17, 5], [30, 17, 14], [15, 23, 6], [23, 23, 12], [38, 23, 9]]) b.d('#2a2140', u, v, n, 2) // prettier-ignore
})

const kind = {
  layer: -1,
  start(it, w) {
    it.up = w.on(it.land, it.when) ? 1 : 0
    it.upV = 0
    it.sign = it.up ? w.add(it.land, { ...it.says, x: it.x, y: it.y }) : null
  },
  step(it, w, dt) {
    if (it.sign || !w.on(it.land, it.when)) return
    // It has been waiting for that: up in one go, a little too far, and still.
    it.upV += (1 - it.up) * 90 * dt - it.upV * 7 * dt
    it.up += it.upV * dt
    if (!it.knocked && it.up > 0.95) {
      it.knocked = true
      w.call('creak', it.x, it.y - 30, it, 200)
      w.puff({ x: it.x, y: it.y, wide: 14, count: 9, vy: -30, colors: ['#c57351', '#7a3f49'] })
    }
    if (it.up > 0.95 && Math.abs(it.upV) < 0.1)
      it.sign = w.add(it.land, { ...it.says, x: it.x, y: it.y })
  },
  paint(it, b) {
    if (it.sign) return
    const lean = 1 - it.up
    leaning(b.ctx, it.x, it.y + 3 + R(4 * Math.max(0, lean)), {
      slope: -0.95 * lean,
      sway: -0.45 * lean,
    })
  },
}

/** A signpost that has lost the ground under its foot, and stands up when `when` is on. */
export const signpost = ({ text, points, when, ...more }) => ({
  kind,
  when,
  says: sign({ text, points, font: 'small' }),
  w: 40,
  h: 56,
  ...more,
})
