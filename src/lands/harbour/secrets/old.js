import { ink } from '../../../art/brush.js'
import { at } from '../../kit/place.js'
import { still } from '../../kit/paint/decor.js'
import { girlThen } from '../../kit/parts/finds/girl.js'
import { water } from '../folk/oldport.js'

// Secret 17. On the old page there was a sea here, as high as the boards that go across. Boats lie along them, and in
// the last but one of them somebody is fishing.
const R = Math.round
const boat = still(66, 26, (b, w, h) => {
  for (let v = 0; v < 17; v++) {
    const half = R(31 - v * 0.35 - (v / 17) ** 3 * 12)
    b.d(ink, w / 2 - half - 1, 6 + v, 2 * half + 2, 1)
    b.d(v < 3 ? '#c5b6b1' : v % 5 === 4 ? '#4a4668' : '#77718f', w / 2 - half, 6 + v, 2 * half, 1)
    if (v > 2) b.d('#928a9c', w / 2 - half, 6 + v, 6, 1)
  }
  // An oar laid across.
  b.line(ink, 8, 7, 44, 2, 3)
  b.line('#c5b6b1', 8, 7, 44, 2, 1)
})

const moored = {
  layer: 0,
  paint(it, b, w, t) {
    const dip = w.reduced ? 0 : R(Math.sin(t * 0.9 + it.x) * 0.9)
    boat(b.ctx, it.x, it.y + dip)
    // The rope to the boards.
    b.d('#c5b6b1', R(it.x) - 24, R(it.y) - 22 + dip, 1, 6)
    if (!it.shared) return
    // Beside her lies a second cushion.
    b.d(ink, R(it.x) + 12, R(it.y) - 24 + dip, 14, 5)
    b.d('#c5b6b1', R(it.x) + 13, R(it.y) - 23 + dip, 12, 3)
  },
}
export const harbourThen = [
  water('old-gulf-west', 115, 23, 12),
  water('old-gulf-east', 147, 21, 12),
  [107, 111, 116, 121, 140, 145, 150].map((col) =>
    at(col, 63, { kind: moored, era: 'then', free: true, w: 66, h: 26, shared: col === 116 }),
  ),
  at(116, 61, girlThen({ id: 'girl:harbour', does: 'fish', sits: true, deep: 16 })),
].flat()
