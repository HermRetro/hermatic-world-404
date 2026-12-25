import { ink } from '../../../art/brush.js'
import { emit } from '../../../lighting/lights.js'
import { still } from '../../kit/paint/decor.js'
import { at } from '../../kit/place.js'

// Hob's chair beside the old hive. When the hive is whole again it hangs there as a lamp, once the bees have moved
// out of it, and there is a second chair.
const R = Math.round
const chair = still(20, 26, (b, w, h) => {
  for (const u of [3, 14]) {
    b.d(ink, u - 1, h - 13, 4, 13)
    b.d('#6d3945', u, h - 12, 2, 12)
  }
  b.d(ink, 1, h - 26, 5, 26)
  b.d('#9f514b', 2, h - 25, 3, 25)
  b.d('#d48a59', 2, h - 25, 1, 25)
  b.d(ink, 1, h - 15, 18, 5)
  b.d('#d48a59', 2, h - 14, 16, 2)
  b.d('#9f514b', 2, h - 12, 16, 1)
  b.d(ink, 4, h - 6, 12, 2)
})
const chairKind = {
  layer: -1,
  paint: (it, b, w) => void (w.meets(it) && chair(b.ctx, R(it.x), R(it.y))),
}
const mended = (w) => w.found.has('home:canopy-2')
export const chairs = [
  at(126, 35, { kind: chairKind, w: 20, h: 26 }),
  at(124, 35, { kind: chairKind, w: 20, h: 26, when: mended, dx: -8 }),
]

const lamp = {
  layer: 0,
  light: (it, w) => (it.lit ? { x: it.x, y: it.y - 26, radius: 118 } : null),
  step: (it, w) => void (it.lit = mended(w) && w.on(it.land, 'bees')),
  paint(it, b, w, t) {
    if (!it.lit) return
    const [x, y] = [R(it.x), R(it.y)]
    // It shines through the straw between the rings, and out of the way they used to fly in.
    for (let n = 0; n < 8; n++) {
      const half = [20, 21, 21, 20, 19, 17, 14, 10][n]
      b.d('#ffe59a', x - half - R(n * 0.9), y - 21 - n * 4, half * 2, 1)
    }
    b.d('#fff3bb', x - 6, y - 28, 9, 6)
    b.d('#ffbe74', x - 6, y - 23, 9, 1)
    emit(b.ctx, x, y - 30, 70, '#ffbe74', w.reduced ? 0.7 : 0.7 + 0.06 * Math.sin(t * 1.7))
  },
}
export const hiveLamp = at(130, 35, { kind: lamp, id: 'hive-lamp', dx: -22, w: 40, h: 50 })
