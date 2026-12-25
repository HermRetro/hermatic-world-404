import { cream, ink, peach } from '../../../art/brush.js'
import { still } from '../../kit/paint/decor.js'
import { emit } from '../../../lighting/lights.js'

// The little room inside the counter of the Mail Van. A dog has lived here who bit tickets. There is one cushion,
// one ball, and a photograph of how small he was.
const R = Math.round

const room = still(94, 46, ({ d, disk }, w, h) => {
  // Papered with old tickets, every one of them bitten.
  for (let row = 0; row < 4; row++)
    for (let n = 0; n < 6; n++) {
      const [x, y] = [3 + n * 15 + (row % 2) * 6, 3 + row * 10]
      if (x > w - 14) continue
      d((n + row) % 3 ? '#8a5a48' : '#7c4650', x, y, 13, 8)
      d('#a85c50', x, y, 13, 1)
      disk('#41234b', x + 13 - (n % 2) * 13, y + 4, 2)
    }
  // The cushion, with a hollow just his size.
  disk(ink, 24, h - 4, 21, 6)
  disk('#a45658', 24, h - 5, 20, 5)
  disk('#7a4260', 24, h - 6, 12, 2)
  for (const x of [4, 43]) disk('#ffcc87', x, h - 5, 1)
  // A puppy in a frame: mostly ears.
  d(ink, 50, 6, 25, 23)
  d('#ed965b', 51, 7, 23, 21)
  d(cream, 53, 9, 19, 17)
  disk('#a5643c', 62, 19, 6, 5)
  disk('#a5643c', 62, 14, 4, 4)
  for (const x of [56, 65]) d('#7c4650', x, 12, 3, 7)
  d(ink, 60, 13, 1, 2)
  d(ink, 64, 13, 1, 2)
  d(ink, 61, 16, 3, 2)
  d('#a45658', 62, 18, 1, 2)
})

/** Its square is the middle of its floor. */
export const kennel = (more = {}) => ({
  kind: {
    layer: -3,
    paint(it, b) {
      room(b.ctx, it.x, it.y)
      emit(b.ctx, it.x, it.y - 24, 60, 0xffb060, 0.7)
    },
  },
  id: 'kennel',
  era: 'now',
  w: 94,
  h: 46,
  free: true,
  ...more,
})

/** The ball: she squeaks it, and somewhere far away somebody stands up. For a `toy`. */
export const squeaker = {
  w: 12,
  h: 11,
  lasts: 1.6,
  busy: 0.3,
  does(it, w) {
    w.noise('mouse', it.x, it.y - 5)
    it.barks = w.time + 0.9
    return 'operate'
  },
  lives(it, w) {
    if (!it.barks || w.time < it.barks) return
    it.barks = 0
    w.noise('dog', it.x + 420, it.y - 60, { soft: true })
  },
  paint({ d, disk }, x, y, u) {
    const flat = u && u < 0.25 ? 3 : 0
    disk(ink, x, y - 5 + flat, 6 + (flat >> 1), 5 - (flat >> 1))
    disk('#3f8a7a', x, y - 5 + flat, 5 + (flat >> 1), 4 - (flat >> 1))
    d(peach, x - 3, y - 8 + flat, 2, 2)
    d('#dca440', x - 5, y - 5 + flat, 11, 1)
  },
}

/** What gives it away from outside: a paw in the varnish of the counter. */
export const paw = {
  layer: 2,
  paint(it, { disk }) {
    const [x, y] = [R(it.x), R(it.y)]
    disk('#c98a78', x, y - 5, 4, 3)
    for (const [u, v] of [
      [-5, 9],
      [-2, 12],
      [2, 12],
      [5, 9],
    ])
      disk('#c98a78', x + u, y - v, 1)
  },
}
