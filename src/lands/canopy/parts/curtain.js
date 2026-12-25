import { size } from '../../kit/tiles.js'
import { still } from '../../kit/paint/decor.js'
import { hangs } from './bough.js'

// The curtain: vines as high as a house on the end of a bough. It goes up and down with it, and is a thing of its
// own because one sees it from far below, where the bough is out of sight.
const long = 13

// Four strands as high as a house, leaf over leaf. The wind has cut them straight below.
const vines = still(92, 13 * size, (b, w, h) => {
  for (const [n, [x, wide, long]] of [[13, 9, 0.98], [58, 10, 0.97], [79, 9, 1], [35, 11, 1]].entries()) {
    const at = (y) => x + 3 * Math.sin(y * 0.045 + n * 2) + 1.4 * Math.sin(y * 0.13)
    for (const [y, tone] of Array.from({ length: Math.floor((h * long) / 5) }, (_, i) => [i * 5, i])) {
      const u = at(y)
      for (const side of [tone % 2 ? 1 : -1, tone % 2 ? -1 : 1]) {
        const out = wide * (0.7 + 0.3 * b.rnd())
        b.line('#0e1f2c', u, y - 2, u + side * (out + 1), y + 6, 6)
        b.line(side < 0 ? '#2f6650' : '#1d4a45', u, y - 1, u + side * out, y + 5, 4)
        b.line(side < 0 ? '#6fa05c' : '#2f6650', u, y - 2, u + side * out, y + 4)
        if (side < 0 && b.rnd() < 0.2) b.d('#ffe59a', u - out, y + 3, 2, 1)
      }
    }
  }
}) // prettier-ignore

const kind = {
  layer: 0,
  step(it) {
    it.bough ??= it.land.things.find((one) => one.id === it.land.id + '/' + it.on)
  },
  paint(it, b) {
    if (it.bough) vines(b.ctx, it.x, it.homeY + hangs(it.bough))
  },
}

/** Its square is the one over its lower end while nothing weighs on the bough `on`. */
export const curtain = ({ on, ...more }) => ({ kind, on, w: 92, h: long * size, free: true, ...more })
