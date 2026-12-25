import { emit } from '../../../lighting/lights.js'
import { ink } from '../look/tones.js'
import { wet } from './line.js'

// A polyp with a light in its cup. What it waits for comes by itself.
const R = Math.round
const at = -14

const kind = {
  layer: 0,
  light: (it) => ({ x: it.x, y: it.y + at, radius: 78 }),
  paint(it, b, w, t) {
    const [x, y] = [R(it.x), R(it.y)]
    emit(b.ctx, x, y + at, 84, 0xffc39a, 1.5)
    b.d(ink, x - 5, y - 11, 11, 11)
    b.d('#a4566a', x - 4, y - 11, 9, 11)
    b.d('#d98a86', x - 4, y - 11, 3, 11)
    b.d(ink, x - 7, y - 3, 15, 3)
    b.d('#694459', x - 6, y - 2, 13, 2)
    for (let n = -3; n <= 3; n++) {
      const sway = w.reduced ? 0 : 1.6 * Math.sin(t * 1.4 + n)
      const tall = 9 - Math.abs(n)
      for (let v = 0; v < tall; v++) {
        const u = R(n * 2 + (n * v) / 7 + (sway * v) / 8)
        b.d(v > tall - 3 ? '#fff3bb' : '#ffc4a8', x + u, y - 12 - v, v > tall - 3 ? 2 : 1, 1)
      }
    }
    b.d('#fff3bb', x - 2, y - 14, 5, 3)
  },
}
export const polyp = (options) => ({ kind, w: 14, h: 20, page: wet, ...options })
