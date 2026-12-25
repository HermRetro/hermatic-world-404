import { cream, ink } from '../../../art/brush.js'
import { at } from '../../kit/place.js'
import { toy } from '../../kit/parts/toy.js'
import { xOf } from '../squares.js'

// Asleep in the moss, always where the shadow of the bough is. When the bough goes up it rolls after the shade
// without waking.
const R = Math.round
const [shade, sun] = [xOf(156), xOf(151) + 4]
const radius = 6

export const dormouse = at(
  156,
  56,
  toy({
    id: 'dormouse',
    w: 16,
    h: 14,
    layer: 1,
    lasts: 2.2,
    does: (it, w) => void w.noise('snore', it.x, it.y, { pitch: 2, volume: 0.6 }),
    lives(it, w, dt) {
      it.bough ??= it.land.things.find((one) => one.id === it.land.id + '/first')
      const goal = it.bough.sunk > 3.4 ? shade : sun
      const off = goal - it.x
      it.pace = Math.abs(off) < 1 ? 0 : Math.sign(off) * Math.min(26, 6 + Math.abs(off))
      it.x += it.pace * dt
      it.turn = (it.turn ?? 0) + (it.pace * dt) / radius
    },
    paint(b, x, y, u, it, t) {
      const breath = it.pace || !t ? 0 : Math.sin(t * 1.4) > 0.3 ? 1 : 0
      b.disk(ink, x, y - 7, 8, 7 + breath)
      b.disk('#c57351', x, y - 7, 7, 6 + breath)
      b.disk('#ffcc87', x - 2, y - 9 - breath, 4, 3)
      const a = it.turn ?? 0
      const on = (angle, far) => [
        R(x + Math.cos(a + angle) * far),
        R(y - 7 + Math.sin(a + angle) * far * 0.85),
      ]
      // Tail over the nose, ears, and one eye that has been asked something.
      for (let n = 0; n < 6; n++) {
        const [p, q] = on(0.4 + n * 0.32, 6)
        b.d('#8d4c47', p - 1, q - 1, 3, 3)
      }
      for (const angle of [-1.1, -0.5]) {
        const [p, q] = on(angle, 7)
        b.d(ink, p - 2, q - 2, 4, 4)
        b.d('#ee8a5e', p - 1, q - 1, 2, 2)
      }
      const [p, q] = on(-0.1, 4)
      if (u > 0.2 && u < 0.7) (b.d(ink, p - 1, q - 1, 3, 3), b.d(cream, p - 1, q - 1))
      else b.d(ink, p - 1, q, 3, 1)
    },
  }),
)
