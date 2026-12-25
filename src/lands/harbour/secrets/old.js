import { ink } from '../../../art/brush.js'
import { at } from '../../kit/place.js'
import { still } from '../../kit/paint/decor.js'
import { girlThen } from '../../kit/parts/finds/girl.js'
import { size } from '../../kit/tiles.js'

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

const sea = {
  layer: -3,
  era: 'then',
  paint(it, b, w, t) {
    const [left, top] = [R(it.x - it.w / 2), R(it.y) - it.h]
    const calm = w.reduced ? 0 : 1
    for (const [v, tone] of [
      [0, '#8a86a6'],
      [2, '#5b5878'],
      [18, '#4a4668'],
      [44, '#3a3656'],
      [80, '#2f2c4a'],
    ])
      b.d(tone, left, top + v, it.w, it.h - v)
    for (let row = 0; row < 7; row++)
      for (let u = (row * 23) % 40; u < it.w - 14; u += 46) {
        const x = u + R(Math.sin(t * 0.6 + row + u) * 3 * calm)
        b.d(row < 2 ? '#c5b6b1' : '#6d6989', left + Math.max(0, x), top + 6 + row * 11, 12 - row, 1)
      }
  },
}
const moored = {
  layer: 0,
  paint(it, b, w, t) {
    const dip = w.reduced ? 0 : R(Math.sin(t * 0.9 + it.x) * 0.9)
    boat(b.ctx, it.x, it.y + dip)
    // The rope to the boards.
    b.d('#c5b6b1', R(it.x) - 24, R(it.y) - 22 + dip, 1, 6)
    if (!it.guest2) return
    // Beside her lies a second cushion.
    b.d(ink, R(it.x) + 12, R(it.y) - 24 + dip, 14, 5)
    b.d('#c5b6b1', R(it.x) + 13, R(it.y) - 23 + dip, 12, 3)
  },
}
const water = (from, to) =>
  at(from, 78, {
    kind: sea,
    era: 'then',
    free: true,
    w: (to - from) * size,
    h: 16 * size,
    dx: ((to - from) * size) / 2 - 8,
  })

export const harbourThen = [
  water(104, 126),
  water(137, 158),
  [107, 111, 116, 121, 140, 145, 150].map((col) =>
    at(col, 63, { kind: moored, era: 'then', free: true, w: 66, h: 26, guest2: col === 116 }),
  ),
  at(116, 61, girlThen({ id: 'girl:harbour', does: 'fish', sits: true, deep: 16 })),
].flat()
