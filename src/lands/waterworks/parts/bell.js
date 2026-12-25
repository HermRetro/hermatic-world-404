import { ink } from '../../../art/brush.js'
import { decor } from '../../kit/paint/decor.js'

// Ren's diving bell as one sees it: hoops, rivets, a pane on each side of the hatch, and three legs in the
// sand. The squares behind it are what carries her.
const brass = { dark: '#54303f', body: '#7a4348', mid: '#a85c50', light: '#ed965b', rim: '#ffcc87' }
const [w, h] = [176, 192]

const kind = decor({
  w,
  h,
  layer: -4,
  paint({ d, disk, line }) {
    const x = w / 2
    // The legs, spread and stayed.
    for (const side of [-1, 1]) {
      line(ink, x + side * 60, 96, x + side * 78, h - 2, 9)
      line(brass.body, x + side * 60 + 1, 96, x + side * 78 + 1, h - 3, 6)
      line(brass.light, x + side * 60 + 1, 96, x + side * 78 + 1, h - 3, 1)
      d(ink, x + side * 78 - 8, h - 6, 24, 6)
      d(brass.mid, x + side * 78 - 7, h - 5, 22, 3)
      line(ink, x + side * 68, 138, x + side * 28, 97, 3)
    }
    // The shell from outside to inside, row by row.
    const half = (v) => (v < 22 ? 42 + Math.sqrt(Math.max(0, 1 - ((22 - v) / 22) ** 2)) * 30 : 72)
    for (let v = 2; v < 96; v++) {
      const outer = Math.round(half(v))
      const inner = v < 32 ? 0 : v < 48 ? 40 : 56
      if (v >= 80) {
        d(ink, x - outer, v, 2 * outer)
        d(
          v < 82 ? brass.rim : v < 86 ? brass.light : v < 92 ? brass.mid : brass.dark,
          x - outer + 1,
          v,
          2 * outer - 2,
        )
        continue
      }
      for (const side of [-1, 1]) {
        const from = side < 0 ? x - outer : x + inner
        d(ink, from, v, outer - inner)
        d(brass.body, from + 1, v, outer - inner - 2)
        if (side < 0) d(brass.light, from + 1, v, 3)
        else d(brass.dark, from + outer - inner - 6, v, 5)
      }
      if (v < 5) d(brass.light, x - outer + 3, v, 2 * outer - 6)
    }
    // Way in from below.
    d('#0e2c4a', x - 24, 80, 48, 16)
    for (const u of [-26, 24]) d(brass.rim, x + u, 80, 2, 16)
    for (let n = -4; n <= 4; n++)
      if (Math.abs(n) > 1) for (const v of [84, 91]) d(brass.rim, x + n * 16, v, 2, 2)
    // What holds a lamp and a kettle inside: two hoops on the ceiling.
    for (const u of [-40, 38]) d(brass.light, x + u, 32, 2, 4)
    for (const v of [24, 44, 60, 74])
      for (const side of [-1, 1]) d(brass.rim, x + side * 65 - 1, v, 2, 2)
    // The ring it was let down by.
    disk(ink, x, 0, 9, 6)
    disk(brass.light, x, 0, 7, 4)
  },
})

/** Its square is on the sand under its middle. */
export const bell = (more = {}) => ({ kind, w, h, ...more })
