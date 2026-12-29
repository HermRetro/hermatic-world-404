import { airs, lanternFar } from '../../kit/behind/index.js'
import { groundAt } from '../../kit/behind/stage.js'
import { dotAt, dotted, seenIn } from '../look/figure.js'
import { airAt, mix } from '../look/tones.js'

// Whoever goes through every land with a lamp is two dots here, and a third that glows. Lifted, that one stands
// beside the head.

const size = 4

export function lanternHere(options) {
  const own = lanternFar({ air: airs.ember.near, ...options })
  const { paint } = own.act
  own.act.paint = (it, b, s) => {
    const foot = groundAt(it, it.x) + 1
    const up = it.raised > 0.5
    const inks = { K: '#0b0f22', b: mix(airAt(s.w.hour()).mid[0], '#0b0f22', 0.7), o: '#ffdf85' }
    const rows = up ? ['KK o', 'KKo ', ' bb ', ' bb ', ' b  '] : ['KK  ', 'KK  ', ' bb ', ' bbo', ' b  ']
    dotted(b, s, it.land, { at: dotAt(s, it.x, foot + 2, size), size, rows, inks, flip: it.dir < 0 })
    if (up) s.shine(it.x + 8 * it.dir, foot - 20, 26, 0xffc46f, 0.8)
    const box = { left: it.x - 40, right: it.x + 40, top: foot - 40, bottom: foot + 1 }
    seenIn(s, it.land, box, () => paint(it, b, s))
  }
  return own
}
