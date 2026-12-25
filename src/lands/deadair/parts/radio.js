import { ink } from '../../../art/brush.js'
import { emit } from '../../../lighting/lights.js'
import { decor } from '../../kit/paint/decor.js'
import { dial, wood } from '../furniture/tones.js'

// A radio on two crates, behind the paper cone it listens with. Somebody has drawn a pair of ears on the cone. What
// looks out of its dial is a corner of the coloured bars.
const [wide, tall] = [44, 40]
const box = decor({
  w: wide,
  h: tall,
  layer: -3,
  paint({ d }) {
    d(ink, 2, 26, 40, 14)
    d(wood[1], 3, 27, 38, 13)
    for (const x of [3, 23]) d(wood[2], x, 28, 18, 2)
    for (const x of [3, 23]) d(wood[2], x, 34, 18, 2)
    d(ink, 0, 2, wide, 25)
    d(wood[2], 1, 3, wide - 2, 23)
    d(wood[3], 1, 3, wide - 2, 2)
    d(wood[1], 1, 23, wide - 2, 3)
    d(ink, 4, 7, 16, 14)
    for (let y = 8; y < 20; y += 3) d('#c98a5b', 5, y, 14, 2)
    d(ink, 23, 6, 18, 18)
    d(dial[0], 24, 7, 16, 16)
  },
})

/** Where the square lies in the dial: the middle of its foot, seen from the foot of the radio. */
export const inDial = [10, -17]

/** `opens` is what the cone sets. */
export const radio = ({ opens, ...more }) => ({
  kind: {
    ...box,
    paint(it, b, w, t) {
      box.paint(it, b, w, t)
      if (!w.meets(it, opens)) emit(b.ctx, it.x + inDial[0], it.y + inDial[1] - 8, 30, dial[3], 0.4)
    },
  },
  w: wide,
  h: tall,
  ...more,
})

/** The ears on the cone, drawn in pencil. */
export const ears = (options) => ({
  kind: {
    layer: 0,
    paint(it, { d }) {
      const [x, y] = [Math.round(it.x), Math.round(it.y)]
      for (const u of [-4, 3]) {
        d('#5c344a', x + u, y - 5, 3, 1)
        d('#5c344a', x + u - 1, y - 4, 1, 3)
        d('#5c344a', x + u + 3, y - 4, 1, 2)
        d('#5c344a', x + u, y - 1, 2, 1)
        d('#5c344a', x + u + 1, y - 3, 1, 1)
      }
    },
  },
  w: 10,
  h: 8,
  free: true,
  ...options,
})
