import { ink } from '../../../art/brush.js'
import { brass } from '../pieces/metal.js'
import { houseOf, markOf } from './house.js'
import { sign } from './signs.js'
import { rows } from '../waters.js'

// A glass tube with a cork in it that stands as high as the water in one of the four rooms. The marks are cut
// into the brass beside it, one for each that fits.
const R = Math.round
const step = 13
const foot = 9

const kind = {
  layer: -3,
  always: true,
  start: (it, w) => {
    it.mark = 0
    it.shake = 0
    it.whole = w.meets(it)
  },
  step(it, w) {
    const { shy } = houseOf(it.land)
    it.whole = w.meets(it)
    it.mark = markOf(it.land, it.of)
    const age = shy && shy.vessel === it.of ? w.time - shy.at : 9
    // The mark that is to blame shakes: the empty foot of one, the brim of the other.
    it.shake = age < 1.1 ? Math.sin(age * 34) * 2 * (1 - age / 1.1) : 0
    it.blamed = age < 1.4
  },
  paint(it, b, w) {
    const { d, disk } = b
    const most = rows[it.of].length - 1
    const tall = most * step + 8
    const [x, y] = [R(it.x), R(it.y) - foot]
    // A brass foot, two rails with the marks, a cap with the sign on a plate over it.
    d(ink, x - 8, y - 1, 17, foot + 1)
    d(brass.body, x - 7, y, 15, foot - 1)
    d(brass.rim, x - 7, y, 15, 1)
    d(brass.dark, x - 7, y + foot - 3, 15, 2)
    d(ink, x - 8, y - tall, 17, tall)
    d(brass.dark, x - 7, y - tall, 2, tall)
    d(brass.light, x + 6, y - tall, 2, tall)
    d('#0a1a26', x - 4, y - tall, 9, tall)
    if (!it.whole) return broken(b, it, x, y, tall)
    const level = y - 3 - R(it.mark * step)
    d('#0e2c4a', x - 4, level, 9, y - level)
    d('#2f7f97', x - 4, level, 9, Math.min(4, y - level))
    d('#a5f3ee', x - 4, level, 9, 1)
    d('#5fb7c6', x + 3, y - tall + 2, 1, tall - 4)
    d('#d8f4ff', x - 3, y - tall + 2, 1, tall - 4)
    for (let n = 0; n <= most; n++) {
      const v = y - 3 - n * step
      const guilty = it.blamed && n === (it.mark < 0.5 || it.mark < most ? R(it.mark) : most)
      const u = guilty ? R(it.shake) : 0
      d(ink, x + 5 + u, v - 1, 7, 3)
      d(guilty ? '#fff3bb' : '#ffcc87', x + 5 + u, v, 6, 1)
    }
    // Whoever lies in that water is not still for long, and the cork tells.
    const nod = it.land.kept.newt === it.of && !w.reduced && w.time % 9 < 0.9
    const cork = level + (nod ? R(2 * Math.sin((w.time % 9) * 7)) : 0) + R(it.shake * 0.6)
    disk(ink, x, cork - 1, 4, 3)
    d('#c98a5e', x - 3, cork - 3, 7, 4)
    d('#efc49a', x - 3, cork - 3, 7, 1)
    cap(b, it, x, y - tall)
  },
}

function cap(b, it, x, y) {
  b.d(ink, x - 9, y - 16, 19, 16)
  b.d(brass.body, x - 8, y - 15, 17, 14)
  b.d(brass.rim, x - 8, y - 15, 17, 1)
  b.d('#163a48', x - 6, y - 13, 13, 11)
  sign(b, it.of, x - 4, y - 11)
}

// Its glass is gone, and so is what it had to say.
function broken(b, it, x, y, tall) {
  for (const [u, v, h] of [[-4, 0, 6], [-2, 0, 4], [2, 0, 7], [4, 0, 5]]) b.d('#5fb7c6', x + u, y - tall + v, 1, h) // prettier-ignore
  for (const [u, h] of [[-4, 8], [-1, 4], [3, 9], [4, 11]]) b.d('#5fb7c6', x + u, y - h, 1, h) // prettier-ignore
  b.d('#7a4348', x - 3, y - 3, 7, 3)
  b.d('#a85c50', x - 3, y - 3, 7, 1)
  cap(b, it, x, y - tall)
}

/** `of` is one of `b n w t`. Whole only `when`. It is screwed to the wall, its square under its foot. */
export const gauge = (of, more = {}) => ({
  kind,
  of,
  w: 20,
  h: (rows[of].length - 1) * step + 34,
  free: true,
  ...more,
})
