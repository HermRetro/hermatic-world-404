import { ink, peach } from '../../../../art/brush.js'
import { mouthX, mouthY, currents } from '../../gear/plugs.js'
import { brass } from './tones.js'

const R = Math.round
const dim = '#242644'

// Up out of one socket, along above them both, and down into the other.
export function pipe(b, from, to, w) {
  const x0 = R(mouthX(from))
  const x1 = R(mouthX(to))
  const y0 = R(mouthY(from))
  const y1 = R(mouthY(to))
  const top = Math.min(y0, y1) - from.up
  const live = from.charge === 'power' && to.charge === 'power'
  const wide = (x, y, w) => {
    b.d(ink, x, y - 4, w, 8)
    b.d(brass[1], x, y - 3, w, 6)
    b.d(brass[0], x, y - 3, w, 2)
    b.d(brass[3], x, y + 1, w, 2)
  }
  const tall = (x, y, h) => {
    b.d(ink, x - 4, y, 8, h)
    b.d(brass[1], x - 3, y, 6, h)
    b.d(brass[0], x - 3, y, 2, h)
    b.d(brass[3], x + 1, y, 2, h)
  }
  const [l, r] = x0 < x1 ? [x0, x1] : [x1, x0]
  tall(x0, top, y0 - top - 7)
  tall(x1, top, y1 - top - 7)
  if (r - l > 6) wide(l, top, r - l)
  for (const x of [l, r]) {
    b.d(ink, x - 6, top - 6, 12, 12)
    b.d(brass[2], x - 5, top - 5, 10, 10)
    b.d(brass[1], x - 5, top - 5, 8, 7)
    b.d(peach, x - 5, top - 5, 9, 1)
    b.d(brass[3], x - 1, top - 1, 2, 2)
  }
  // Collars, and between them small windows in which the current shows.
  const phase = w.reduced ? 0 : Math.floor(w.time * 5)
  for (let x = l + 30, n = 0; x < r - 14; x += 42, n++) {
    b.d(ink, x - 3, top - 5, 6, 10)
    b.d(brass[2], x - 2, top - 4, 4, 8)
    b.d(peach, x - 2, top - 4, 4, 1)
    if (x + 24 >= r - 8) continue
    b.d(ink, x + 15, top - 2, 9, 4)
    const on = live && (x0 < x1 ? n - phase : n + phase) % 3 !== 0
    b.d(on ? currents.power[1] : dim, x + 16, top - 1, 7, 2)
    if (on) b.d(currents.power[0], x + 18, top - 1, 3, 1)
  }
  for (const [x, y] of [
    [x0, y0],
    [x1, y1],
  ]) {
    for (let v = top + 40; v < y - 20; v += 46) {
      b.d(ink, x - 5, v - 3, 10, 6)
      b.d(brass[2], x - 4, v - 2, 8, 4)
      b.d(peach, x - 4, v - 2, 8, 1)
    }
  }
}
