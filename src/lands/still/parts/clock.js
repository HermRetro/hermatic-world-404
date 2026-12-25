import { warm } from '@hermretro/hermatic-engine/rendering/batch'
import { emit } from '../../../lighting/lights.js'
import { dial, pointAt } from '../look/dial.js'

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
      // A thick peg, driven into wall or rock, and a chain over it.
      b.d(ink, x - 5, y - radius - 12, 10, 7)
      b.d(brass, x - 4, y - radius - 11, 8, 5)
      b.d(light, x - 4, y - radius - 11, 8, 1)
      for (const u of [-2, 1]) b.d(ink, x + u, y - radius - 6, 1, 4)
      b.d(light, x - 2, y - radius - 9, 4, 3)
      b.d(ink, x - 1, y - radius - 2, 2, 2)
    }
    small(b, x, y, shown(it.land, w))
    glowing(b, it.land, w, x, y, radius)
  },
}

/**
 * What is not in the plain face of a clock: the mark of the moment at which something of hers holds the time, and the
 * eight pale marks before the first, which come up one by one for whoever sits on the sixth chair.
 */
export function glowing(b, land, w, x, y, r, back = false) {
  const { stuck, waits = 0 } = land.state
  const { t } = land.kept
  const dot = (at, tone, large) => {
    const [c, s] = pointAt(at)
    const [u, v] = [R(x + (back ? -c : c) * (r - 1)), R(y + s * (r - 1))]
    if (large) b.d(ink, u - 2, v - 2, 5, 5)
    b.d(tone, u - (large ? 1 : 0), v - (large ? 1 : 0), large ? 3 : 1, large ? 3 : 1)
  }
  if (stuck?.by && stuck.by !== w.hero && stuck.by !== 'rock') {
    dot(t, light, true)
    emit(b.ctx, x + pointAt(t)[0] * (back ? -r : r), y + pointAt(t)[1] * r, 12, warm, 0.8)
  }
  const many = t < 0 ? 8 : Math.min(8, Math.floor(waits * 2.7))
  for (let n = 1; n <= many; n++) dot(-n, '#c57351', r > 14)
}

/** Hangs on the wall behind its square, `lift` pixels above its foot, or stands there on a `stick`. */
export const clock = ({ lift = 14, stick = false } = {}) => ({ kind, w: 24, h: 24, lift, stick })
