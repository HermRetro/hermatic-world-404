import { emit } from '../../../lighting/lights.js'
import { warm } from '@hermretro/hermatic-engine/rendering/batch'
import { end } from '../tower/times.js'
import { wind } from './winding.js'

// The crank under the great dial. She turns the hand herself, and whoever turns the hand turns the tower: three
// seconds for every one, so that a ride has not to be walked.
const fast = 3
const R = Math.round
const [ink, iron, brass, light] = ['#2a2440', '#5a3142', '#a8664f', '#ffcc87']

const kind = {
  layer: -2,
  both: true,
  reach: 12,
  start: (it) => (it.round = 0),
  prompt: () => 'Turn',
  use(it, w, h) {
    // When everything lies there is nothing left to turn: it knocks against its stop.
    if (it.land.kept.t >= end) {
      it.jolted = w.time
      w.noise('clank', it.x, it.y - 20, { quiet: true })
      return 'operate'
    }
    return wind(it, w, h, (_, dt) => {
      const { state, kept } = it.land
      if (kept.t >= end) return null
      state.hand = fast
      const before = it.round
      // Held up, it gives a little and springs back.
      it.round += state.stuck ? Math.sin(w.time * 9) * dt * 0.4 : dt * 1.1
      if (Math.floor(before * 8) !== Math.floor(it.round * 8)) w.noise('ratchet', it.x, it.y - 20)
      return it.round
    })
  },
  paint(it, b, w) {
    const [x, y] = [R(it.x), R(it.y)]
    // A shaft from the works, a foot of iron, and the handle.
    b.d(ink, x - 2, y - 70, 4, 52)
    b.d(iron, x - 1, y - 70, 2, 52)
    b.d(brass, x - 1, y - 70, 1, 52)
    b.d(ink, x - 5, y - 24, 10, 24)
    b.d(iron, x - 4, y - 23, 8, 22)
    b.d(brass, x - 4, y - 23, 3, 22)
    b.d(ink, x - 8, y - 5, 16, 5)
    b.d(brass, x - 7, y - 4, 14, 3)
    b.d(light, x - 7, y - 4, 14, 1)
    const jolt = w.time - (it.jolted ?? -9) < 0.12 ? 0.14 : 0
    const a = it.round * Math.PI * 2 - 0.9 + jolt
    const [u, v] = [R(x + 13 * Math.cos(a)), R(y - 20 + 13 * Math.sin(a))]
    b.line(ink, x - 2, y - 22, u - 2, v - 2, 5)
    b.line(light, x - 1, y - 21, u - 1, v - 1, 3)
    b.disk(ink, u, v, 4)
    b.disk('#c57351', u, v, 3)
    b.d(light, u - 1, v - 2, 2, 1)
    b.disk(ink, x, y - 20, 4)
    b.disk(brass, x, y - 20, 3)
    emit(b.ctx, x, y - 22, 22, warm, 0.3)
  },
}

export const crank = () => ({ kind, id: 'crank', w: 24, h: 34, free: true })
