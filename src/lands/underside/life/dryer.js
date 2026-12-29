import { ink } from '../../../art/brush.js'
import { at } from '../../kit/place.js'
import { draft } from '../../kit/parts/currents/draft.js'
import { socket } from '../../kit/parts/sockets/socket.js'
import { brass, cream, rose } from './tones.js'

// A hair dryer for a whole family, on a stand. It wants electricity, and gets it from the other side of the
// counter, over whoever has a cable. A bucket goes before it like a hat.
const blower = draft({ w: 6, h: 2, dir: 'left', power: 200, when: 'dryer' })

const kind = {
  ...blower.kind,
  paint(it, b, w, t) {
    blower.kind.paint(it, b, w, t)
    // The housing over the fan: a wide mouth, a handle, and a switch that has been painted over.
    const [x, y] = [Math.round(it.x0), Math.round(it.y) - 16]
    for (let v = -13; v <= 13; v++) {
      const long = Math.round(17 * Math.sqrt(1 - (v / 14) ** 2))
      b.d(ink, x - 6, y + v, long + 6, 1)
      if (Math.abs(v) < 12) b.d(v < -4 ? rose[2] : rose[1], x - 2, y + v, long, 1)
    }
    b.d(ink, x - 12, y - 11, 8, 23)
    b.d(brass[2], x - 11, y - 10, 5, 21)
    b.d(brass[3], x - 11, y - 10, 5, 2)
    for (let v = -7; v < 9; v += 4) b.d(ink, x - 11, y + v, 5, 1)
    b.d(cream, x + 5, y - 2, 3, 3)
    if (it.blow < 0.1 || w.reduced) return
    b.d(brass[3], x - 13 - (Math.floor(t * 8) % 3), y - 6, 1, 12)
  },
}

export const dryer = [
  { ...at(156, 13, { ...blower, id: 'dryer', dx: 6 })[0], kind },
  at(149, 13, socket({ id: 'dryer-live', look: 'plate', gives: 'power', dx: -11, dy: -30, free: true })),
  at(
    157,
    13,
    socket({ id: 'dryer-plug', look: 'plate', takes: 'power', sets: 'dryer', dy: -34, free: true }),
  ),
]
