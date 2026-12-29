import { emit } from '../../../lighting/lights.js'
import { box, ink, iron, piece, R } from './tones.js'

// The far side of the mast is a little window onto the coast she climbed
// from. Even before power the tide moves. When Sol hears all four voices
// a mail boat crosses, and the lighthouse starts answering his aerial.
const [wide, high] = [94, 52]
export const harbour = piece(
  wide,
  high,
  ({ d, disk, line }) => {
    box(d, 0, 0, wide, high, iron)
    d(ink, 3, 3, 88, 46)
    for (const [i, colour] of [
      '#1b1c3a',
      '#292955',
      '#493663',
      '#684065',
      '#a45760',
      '#de7753',
    ].entries())
      d(colour, 5, 5 + i * 5, 84, 5)
    disk('#f2ba75', 62, 28, 7)
    for (let n = 0; n < 9; n++) d('#5a3e6b', 49 + n * 3, 24 + ((n * 7) % 2), 4, 1)
    // Across the water, the Crown and its long ladder.
    for (let x = 5; x < 89; x++) {
      const v = R(31 + 2 * Math.sin(x * 0.12) + 1.8 * Math.sin(x * 0.31))
      d('#372b53', x, v, 1, 36 - v)
    }
    d('#191b39', 5, 34, 84, 13)
    for (let n = 0; n < 4; n++) d('#784464', 57 + n * 2, 34 + 2 * n, 11 - 2 * n, 1)
    d(ink, 5, 29, 15, 8)
    d('#13142f', 6, 23, 9, 7)
    d('#312b50', 12, 25, 6, 5)
    d('#936061', 8, 26, 2, 2)
    d('#281e39', 17, 14, 5, 20)
    d('#97576a', 21, 19, 1, 14)
    d(ink, 16, 14, 7, 5)
    line(ink, 15, 14, 19, 10)
    line(ink, 19, 10, 23, 14)
    for (let n = 0; n < 6; n++) d('#6c4d63', 16, 20 + n * 2, 2, 1)
    d(ink, 0, 48, 94, 4)
    d('#a56d64', 0, 48, 94, 1)
  },
  {
    layer: -5,
    live(it, { d, ctx, line }, w, t) {
      const [x, y] = [R(it.x) - 47, R(it.y) - 52]
      const time = w.reduced ? 4 : t
      for (let n = 0; n < 12; n++) {
        const u = x + 8 + ((n * 23 + Math.floor(2 * time)) % 73)
        d(n % 3 ? '#384366' : '#6a5374', u, y + 35 + ((n * 7) % 11), 3 + (n % 4), 1)
      }
      if (!w.on(it.land, 'carrier')) return
      const lit = w.reduced || time % 5 < 1.4
      if (lit) {
        d('#ffdc92', x + 17, y + 15, 5, 2)
        emit(ctx, x + 20, y + 16, 26, '#ffcc87', 0.53)
        d('#bd6562', x + 19, y + 37, 4, 1)
        d('#ffdc92', x + 21, y + 40, 2, 1)
      }
      const u = x + 79 - R((52 * (time % 23)) / 23)
      const v = y + 39 + R(Math.sin(time * 2))
      d('#111529', u - 7, v - 1, 15, 3)
      d('#80546c', u - 5, v + 2, 10, 1)
      d('#ef9465', u - 4, v - 3, 4, 2)
      d('#272341', u + 1, v - 9, 1, 8)
      line('#f8c390', u + 1, v - 9, u + 5, v - 8)
      d('#615679', u + 3, v + 4, 7, 1)
    },
  },
)
