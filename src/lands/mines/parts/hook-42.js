import { ink } from '../../../art/brush.js'
import { emit } from '../../../lighting/lights.js'
import { brass, iron } from '../../kit/parts/rides/art.js'
import { write } from '../../kit/text/write.js'
import { listening, pushed } from './passing.js'

// One hook more than there are lamps, with a number under it. Once somebody has written it down there hangs a
// lamp on it, and unlike all the others it is black and white.
const R = Math.round

const kind = {
  ...listening,
  layer: -4,
  light: (it, w) => (w.meets(it, it.holds) ? { x: it.x, y: it.y - 16, radius: 54 } : null),
  paint(it, b, w) {
    const [x, y] = [R(it.x), R(it.y)]
    b.d(ink, x - 3, y - 30, 7, 4)
    b.d(iron.light, x - 2, y - 29, 5, 1)
    b.d(iron.light, x, y - 26, 1, 3)
    b.d(ink, x - 8, y - 9, 17, 9)
    b.d(brass.light, x - 7, y - 8, 15, 7)
    b.d(brass.dark, x - 7, y - 2, 15, 1)
    write(b, it.text, x + 1, y - 7, { font: 'small', color: '#5c344a', align: 'center' })
    if (!w.meets(it, it.holds)) return
    const u = x + R(pushed(it, w, 3))
    b.d(ink, u - 1, y - 27, 3, 3)
    b.d(ink, u - 4, y - 25, 9, 12)
    b.d('#f7f3ee', u - 3, y - 24, 7, 2)
    b.d('#f7f3ee', u - 2, y - 21, 5, 5)
    b.d('#ffffff', u - 1, y - 20, 2, 3)
    b.d('#f7f3ee', u - 3, y - 15, 7, 1)
    emit(b.ctx, u, y - 18, 54, 0xf3efe4, 0.7)
  },
}

/** `text` its number, `holds` the signal with which a lamp hangs there. */
export const hook42 = (options) => ({ kind, w: 18, h: 30, free: true, ...options })
