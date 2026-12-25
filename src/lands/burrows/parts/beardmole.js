import { ink } from '../../../art/brush.js'
import { littleMole } from './littlemole.js'
import { trifle } from './trifle.js'

const R = Math.round
// It has a look round, nods, and shuts the beard again like a curtain.
const [parts, out, shuts] = [0.35, 2.4, 2.9]

/**
 * Somebody who lives in it. E parts the hair, a mole looks out, and shuts it again. `n` chooses its cap; `tones`
 * are those of the hair, light, middle and dark.
 * @param {{ n?: number, tones?: string[], [more: string]: any }} [options]
 */
export const beardMole = ({ n = 1, tones = ['#d48a59', '#a65d4a', '#7b4442'], ...more } = {}) =>
  trifle({
    word: 'Part',
    noise: 'rustle',
    after: shuts,
    does: (it, w) => (it.back = Math.sign(w.hero.x - it.x) || 1),
    answer: (it, w) => w.noise('rustle', it.x, it.y, { soft: true }),
    art(b, x, y, s) {
      const { since, calm } = s
      if (since > shuts) {
        // One tuft that lies a little differently.
        b.line(tones[0], x - 4, y + 3, x - 1, y - 3, 2)
        b.line(tones[0], x + 4, y + 3, x + 2, y - 2, 2)
        return
      }
      const wide = Math.min(1, since / parts, (shuts - since) / (shuts - out))
      const half = R(3 + 7 * wide)
      b.d(ink, x - half, y - 2, 2 * half, 8)
      const up = calm ? 1 : Math.max(0, Math.min(1, (since - parts) / 0.25, (out - since) / 0.25))
      const looks = since < 1.3 ? -s.it.back : s.it.back
      littleMole(b, x, y + 4, { n, dir: looks, up, blink: since > 1.2 && since < 1.35 })
      for (const side of [-1, 1])
        for (const k of [0, 1, 2, 3])
          b.line(
            tones[k % 3],
            x + side * (half + 2 * k),
            y + 7,
            x + side * (half + 2 + 2 * k),
            y - 5 + k,
            2,
          )
    },
    w: 14,
    h: 14,
    ...more,
  })
