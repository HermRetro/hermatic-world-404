import { cool } from '@hermretro/hermatic-engine/rendering/batch'
import { emit } from '../../../lighting/lights.js'
import { faceOf } from '../../kit/parts/squares/great-hole.js'
import { listed } from '../../kit/parts/squares/listed.js'

// Five by five squares of the icefall: blue ice, moss and a pine, cut clean on all sides. Once it is home,
// what falls in its place is a white edge round nothing.
const R = Math.round
const large = 80
const ink = '#1b3658'

export function block(it, b, w) {
  const [x, y] = [R(it.x) - large / 2, R(it.y) - large]
  if (it.empty) return nothing(b, x, y)
  b.ctx.drawImage(faceOf({ art: 'still', picture: listed(w, 'great', 'still').picture }), x, y)
  for (const i of [0, large - 2]) {
    b.d(ink, x + i, y, 2, large)
    b.d(ink, x, y + i, large, 2)
  }
  b.d('#fff3bb', x + 2, y + 2, large - 4, 1)
  b.d('#d8eef0', x + 2, y + 3, 1, large - 5)
  // The corner that stayed behind on the old road.
  b.d(ink, x + 64, y, 16, 16)
  b.d('#2f5f7f', x + 65, y + 15, 15, 1)
  b.d('#2f5f7f', x + 64, y + 2, 1, 14)
  // Snow collects along the cut when the two pieces fit. Farther
  // down, the snow goes back into the picture with the tree.
  const { kept } = it.land
  if (kept.t <= 5 && w.hero.ground === it) {
    const many = Math.min(9, Math.ceil((5 - kept.t) * 4))
    for (let n = 0; n < many; n++) {
      const u = x + 5 + n * 7
      const v = y + 5 + R((n * 3 + Math.max(0, kept.t) * 8) % 19)
      b.d('#d8eef0', u, v, 2, 2)
      if (kept.t <= 3) b.d('#fff3bb', u, y + 2, 7, 2)
    }
  }
  emit(b.ctx, x + 40, y + 40, 90, cool, 0.5)
}

function nothing({ d }, x, y) {
  d('#33345a', x + 2, y + 2, large - 4, large - 4)
  for (let i = 0; i < large; i += 16) {
    d('#47405a', x + i, y + 1, 1, large - 2)
    d('#47405a', x + 1, y + i, large - 2, 1)
  }
  for (const i of [0, large - 2]) {
    d('#fff3bb', x + i, y, 2, large)
    d('#fff3bb', x, y + i, large, 2)
  }
}
