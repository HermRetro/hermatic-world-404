import { cream, ink, peach } from '../../../../art/brush.js'
import { still } from '../../../kit/paint/decor.js'
import { spring } from '../../../kit/parts/movers/spring.js'
import { block, corner } from '../../lattice.js'
import { lit } from '../../look/window.js'
import { scenery } from '../dotted.js'

// Somebody lives in the last rock and has put cloth over the door against the sun. Whoever walks off the edge
// above comes down on it and is thrown back up.

const [wide, high] = [96, 46]
const stripes = ['#b0584c', '#e9dfc4']
const dim = ['#8a4a4c', '#b3a590']

// Bolted to the rock on its right, a little lower at the outer end.
const cloth = still(wide, high, ({ d }) => {
  for (let n = 0; n < 34; n++) d(ink, wide - 4 - n * 2, high - 4 - n, 5, 4)
  for (let n = 0; n < 34; n++) d('#8da0c0', wide - 3 - n * 2, high - 3 - n, 3, 1)
  d(ink, wide - 5, 0, 5, high)
  d('#4f5a72', wide - 4, 1, 3, high - 2)
  for (let x = 0; x < wide - 4; x++) {
    const sag = 2 + Math.round(3 * Math.sin((x / wide) * Math.PI))
    const tone = stripes[Math.floor(x / 12) % 2]
    d(ink, x, sag - 1, 1, 14)
    d(tone, x, sag, 1, 12)
    d(tone === cream ? cream : peach, x, sag, 1, 1)
    d('#1b1530', x, sag + 8, 1, 1)
    if (x % 12 > 1 && x % 12 < 10) {
      d(ink, x, sag + 12, 1, 5)
      d(tone, x, sag + 11, 1, 4)
    }
  }
})

const base = spring({ power: 9.6 })
const kind = {
  ...base.kind,
  paint(it, b) {
    const [x, y] = [Math.round(it.x), Math.round(it.y) - it.h]
    const down = Math.max(0, Math.round(it.flat / 2))
    const [col, row] = [x - corner[0], y - corner[1]].map((n) => Math.floor(n / block))
    if (lit(col, row, it.land)) return cloth(b.ctx, x, y + high + down)
    for (let n = 0; n < 6; n++) b.d(dim[n % 2], x - 48 + n * 16, y + (down > 2 ? 4 : 0), 16, 16)
  },
}
/** It ends where the rock begins: the middle of its cloth is three squares before that. */
export const awning = { ...base, kind, w: wide, h: 16, free: true }

/** The house behind it: a cup on a box, and a hammock that is still warm. */
export const lastHome = {
  w: 32,
  h: 30,
  kind: scenery({
    w: 32,
    h: 30,
    layer: -4,
    paint({ d }) {
      for (let x = 0; x < 32; x++) {
        const sag = Math.round(9 * Math.sin((x / 31) * Math.PI))
        d(ink, x, 1 + sag, 1, 5)
        d(x % 5 < 3 ? '#2f7f97' : '#7fc6c4', x, 2 + sag, 1, 3)
      }
      d(ink, 12, 20, 14, 10)
      d('#9a6c56', 13, 21, 12, 9)
      d(peach, 13, 21, 12, 1)
      d(ink, 16, 15, 7, 6)
      d(cream, 17, 16, 5, 4)
      d(ink, 23, 16, 2, 3)
    },
  }),
}
