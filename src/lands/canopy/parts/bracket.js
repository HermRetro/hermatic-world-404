import { spring } from '../../kit/parts/movers/spring.js'
import { ink } from '../../../art/brush.js'

// A shelf of fungus on the bark, as elastic as a drum. Four of them lead up along Old Hollow.
const R = Math.round
const { kind: springs } = spring()

const kind = {
  ...springs,
  paint(it, b, w) {
    const flat = R(Math.max(w.reduced ? 0 : -4, Math.min(it.give, it.flat)))
    // It grows out of the trunk to the right of it.
    const wall = it.x + it.w / 2 + 4
    const long = it.w + 8
    const top = it.y - it.h + 1 + flat
    for (let n = 0; n < long; n++) {
      const u = n / long
      const x = wall - long + n
      const thick = R(22 * Math.sqrt(1 - (1 - u) ** 2) * (1 - flat * 0.03)) + 2
      const y = R(top + (1 - u) * 1.5 + (u < 0.8 ? flat * 0.3 * Math.sin(u * 4) : 0))
      b.d(ink, x, y - 1, 1, thick + 3)
      b.d('#7a3f45', x, y, 1, thick + 1)
      b.d('#b5633f', x, y, 1, Math.max(3, thick * 0.72))
      b.d('#e59a55', x, y, 1, Math.max(3, thick * 0.44))
      b.d('#ffe59a', x, y, 1, 2)
      if (n % 5 === 0 && thick > 8) b.d('#41234b', x, y + thick - 3, 1, 4)
      if ((n + 3) % 11 < 4 && u > 0.2) b.d('#fff3bb', x, y + 2, 1, 2)
    }
  },
}

export const bracket = (options) => ({
  ...spring({ power: 11, style: 'mushroom', ...options }),
  kind,
  h: 18,
  w: 38,
})
