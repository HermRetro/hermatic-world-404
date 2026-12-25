import { still } from '../../kit/paint/decor.js'
import { size } from '../../kit/tiles.js'
import { pine } from './growing.js'

// One tree of the hanging wood is as old as the hills. It stands behind the others, twenty squares long, and a
// house for birds is on it, with their washing out, the way up that is right for them.
const tones = ['#1c1a3a', '#3a2547', '#5e3152', '#a2505f']

function house({ d }, x, y) {
  d('#1f1230', x - 1, y - 2, 18, 17)
  d('#a85c50', x, y - 1, 16, 12)
  d('#ed965b', x, y - 1, 3, 12)
  for (let j = 0; j < 7; j++)
    d(j < 5 ? '#41234b' : '#ffb29a', x - 2 + j * 1.5, y + 11 + j, 20 - j * 3, 1)
  d('#1f1230', x + 6, y + 3, 5, 5)
  d('#ffcc87', x + 7, y - 2, 3, 1)
  // A line to the next bough, and three things too small for anybody else. They hang up, of course.
  for (let u = 0; u < 34; u++)
    d('#8f4d63', x + 17 + u, y + 6 + Math.round(2 * Math.sin((u / 34) * 3.1)), 1, 1)
  for (const [n, tone] of ['#a0e3c8', '#fff3bb', '#e0706a'].entries()) {
    d(tone, x + 21 + n * 9, y + 1, 6, 6)
    d('#1f1230', x + 23 + n * 9, y + 1, 1, 3)
  }
}

export function greatPine({ land, col, row, tall }) {
  const wide = 180
  const draw = still(wide, tall + 8, (b) => {
    pine(b, wide / 2, 4, tall, tones, 5, {
      bare: 0.05,
      crown: 0.3,
      bark: ['#1a1838', '#3a2547', '#7a3f55'],
    })
    // Its foot is broader than itself and holds on to the hill with roots.
    for (let j = 5; j < 24; j++) {
      const more = Math.round(9 * (1 - j / 24) ** 2)
      b.d('#1a1838', wide / 2 - 11 - more, j, 22 + 2 * more, 1)
      b.d('#3a2547', wide / 2 - 9 - more, j, 8 + more, 1)
      b.d('#7a3f55', wide / 2 - 9 - more, j, 2, 1)
    }
    house(b, wide / 2 + 16, 150)
  })
  return {
    id: 'great-pine',
    kind: { layer: -12, paint: (it, b) => draw(b.ctx, it.x, it.y) },
    x: land.at[0] + (col + 0.5) * size,
    y: land.at[1] + row * size + tall,
    w: wide,
    h: tall + 8,
  }
}
