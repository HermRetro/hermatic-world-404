import { dial } from '../look/dial.js'

// A small round clock with one hand, the scale of everything here. When something holds the time, its hand
// trembles like all the others.
const R = Math.round
const radius = 11
const small = dial(radius)
const [ink, brass, light] = ['#2a2440', '#a8664f', '#ffcc87']

/** What a hand shows: the time, or a hair to either side of it while the time is held. */
export const shown = (land, w) =>
  land.kept.t + (land.state.stuck && !w.reduced ? (Math.floor(w.time * 6) % 2 ? 0.35 : -0.35) : 0)

const kind = {
  layer: -3,
  paint(it, b, w) {
    // The storey it hung in has flown apart.
    if (it.aboard?.away) return
    const [x, y] = [R(it.x), R(it.y) - it.lift]
    if (it.stick) {
      b.d(ink, x - 2, y + 8, 4, it.lift - 8)
      b.d(brass, x - 1, y + 8, 2, it.lift - 8)
      b.d(light, x - 1, y + 8, 1, it.lift - 8)
      b.d(ink, x - 5, R(it.y) - 2, 10, 2)
    } else {
      // A hook in the wall, and a chain.
      b.d(ink, x - 2, y - radius - 8, 4, 4)
      b.d(light, x - 1, y - radius - 7, 2, 1)
      b.d(brass, x, y - radius - 5, 1, 5)
    }
    small(b, x, y, shown(it.land, w))
  },
}

/** Hangs on the wall behind its square, `lift` pixels above its foot, or stands there on a `stick`. */
export const clock = ({ lift = 14, stick = false } = {}) => ({ kind, w: 24, h: 24, lift, stick })
