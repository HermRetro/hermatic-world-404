import { ink } from '../../../art/brush.js'
import { emit } from '../../../lighting/lights.js'
import { still } from '../../kit/paint/decor.js'
import { load } from '../../kit/parts/loads/load.js'

const R = Math.round
const lampShape = (b, u, v) => {
  b.d(ink, u + 5, v, 4, 3)
  b.d('#ffcf6d', u + 6, v, 2, 2)
  for (let n = 0; n < 6; n++) {
    b.d(ink, u + 4 - n, v + 3 + n, 6 + 2 * n, 1)
    b.d('#d08a5c', u + 5 - n, v + 3 + n, 4 + 2 * n, 1)
    b.d('#ffcf6d', u + 5 - n, v + 3 + n, 2, 1)
  }
  b.d(ink, u - 1, v + 9, 16, 2)
  b.d('#fff3bb', u + 4, v + 11, 6, 2)
}

/**
 * Fen's small brass lamp with a shade. It throws everything it has on the ground before her feet: no cap folds for it
 * and no moth has noticed it yet, so for the rules it is no light at all.
 */
export const shadedLamp = (more = {}) =>
  load({
    name: 'fenlamp',
    w: 14,
    h: 14,
    weight: 0.4,
    paint: (b) => lampShape(b, 0, 0),
    live(it, b, w, t, x, y) {
      const h = w.hero
      const foot = w.carried === it ? h.y : y
      emit(b.ctx, x, foot - 6, 88, '#ffb45e', 0.95)
      b.d('#fff9df', x - 2, y - 2, 4, 1)
    },
    ...more,
  })

const bed = still(56, 26, (b) => {
  // Three boxes, a mattress of last year's caps, and a blanket with nobody's initials.
  for (const u of [2, 21, 40]) {
    b.d(ink, u, 13, 14, 13)
    b.d('#6d3945', u + 1, 14, 12, 11)
    b.d('#9f514b', u + 1, 14, 12, 2)
  }
  b.d(ink, 0, 7, 56, 7)
  b.d('#c9b3a8', 1, 8, 54, 5)
  b.d('#eef6e6', 2, 4, 13, 6)
  b.d('#8993ae', 2, 9, 13, 1)
  b.d(ink, 17, 6, 38, 7)
  b.d('#56685a', 18, 7, 36, 5)
  for (let u = 20; u < 52; u += 6) b.d('#b3ab70', u, 7, 2, 5)
})
/** The bed of somebody who is up most of the night. The lamp that hung over it is Fen's until a letter has come;
 * `lamp: false` is another bed of the same kind, in which nobody has ever got used to one. */
export const cot = (more = {}) => ({
  id: 'cot',
  lamp: true,
  w: 56,
  h: 26,
  ...more,
  kind: {
    layer: -1,
    paint(it, b, w) {
      const [x, y] = [R(it.x), R(it.y)]
      bed(b.ctx, x, y)
      if (!it.lamp) return
      // A nail in the wall and a string.
      b.d(ink, x - 21, y - 47, 3, 3)
      if (w.found.has('sent:fen')) return
      b.d('#d48a59', x - 20, y - 45, 1, 7)
      lampShape(b, x - 27, y - 38)
      emit(b.ctx, x - 20, y - 22, 40, '#ffb45e', 0.6)
    },
  },
})
