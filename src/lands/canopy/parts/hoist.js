import { ride } from '../../kit/ride.js'
import * as art from '../../kit/parts/rides/art.js'
import { ink, peach, cream } from '../../../art/brush.js'

// The Bough Hoist: a basket on a limb that somebody has bent down and pegged. The rope runs up through the leaves
// beside the way, and the washing that was put in to dry comes along every time.
const R = Math.round
const rise = 74

const basket = art.sprite(44, 78, (b) => {
  b.line(ink, 6, 52, 21, 5, 3)
  b.line(ink, 37, 52, 22, 5, 3)
  b.line('#d48a59', 7, 52, 22, 5)
  b.line('#a45658', 37, 52, 23, 5)
  b.d(ink, 2, 52, 40, 20)
  b.d('#41234b', 3, 53, 38, 17)
}, { hung: true }) // prettier-ignore
const front = art.sprite(44, 78, (b) => {
  for (let j = 0; j < 4; j++)
    for (let i = 0; i < 10; i++) {
      const odd = (i + j) % 2
      b.d(ink, 2 + i * 4, 56 + j * 5, 5, 5)
      b.d(odd ? '#d48a59' : '#9f514b', 2 + i * 4, 56 + j * 5, 4, 4)
      if (odd) b.d(peach, 2 + i * 4, 56 + j * 5, 3, 1)
    }
  b.d(ink, 0, 52, 44, 5)
  b.d('#c57351', 1, 53, 42, 3)
  b.d(peach, 1, 53, 42, 1)
  // A shirt, a sock, half a tablecloth.
  b.d(ink, 4, 54, 12, 15)
  b.d('#a9c6c4', 5, 54, 10, 13)
  b.d(cream, 5, 54, 4, 13)
  b.d(ink, 28, 54, 10, 18)
  for (let v = 0; v < 16; v++) for (let u = 0; u < 8; u++) b.d(((u >> 1) + (v >> 1)) % 2 ? '#c2453f' : cream, 29 + u, 54 + v) // prettier-ignore
}, { hung: true }) // prettier-ignore

export const hoist = ride({
  w: 42,
  h: 78,
  word: 'Pull the peg',
  call: 'Whistle',
  stance: 'stand',
  seat: { y: 4 },
  deck: { half: 17, up: 4 },
  cable: rise,
  bore: { w: 64, h: 92 },
  run: 'pulley',
  stride: 56,
  toot: 'whistle',
  paint: (it, b) => basket(b.ctx, it.x, it.y),
  near: (it, b) => front(b.ctx, it.x, it.y),
  track(b, it, from, to) {
    const { line } = it
    for (let s = from; s < to; s += 2) {
      const { x, y } = line.at(Math.min(s, line.length))
      b.d(ink, R(x) - 1, R(y) - rise + 3, 4, 3)
      b.d('#d48a59', R(x), R(y) - rise + 4, 2, 1)
    }
  },
  // The peg it is tied to, and the end of the bent limb over it.
  post(b, end) {
    const { x, y } = end
    const out = end.which ? 1 : -1
    b.d(ink, x + out * 27 - 3, y - 20, 7, 21)
    b.d('#8d4c47', x + out * 27 - 2, y - 19, 5, 19)
    b.d(peach, x + out * 27 - 3, y - 20, 7, 1)
    b.d('#d48a59', x + out * 27 - 4, y - 12, 9, 3)
    b.line(ink, x + out * 64, y - rise - 22, x - out * 6, y - rise, 7)
    b.line('#6d3945', x + out * 64, y - rise - 22, x - out * 6, y - rise, 5)
    b.line('#c57351', x + out * 64, y - rise - 23, x - out * 6, y - rise - 1)
  },
})
