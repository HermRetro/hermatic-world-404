import { ink } from '../../../art/brush.js'
import { emit } from '../../../lighting/lights.js'
import { still } from '../../kit/paint/decor.js'

const amber = 0xff9a51

const picture = (curtain) =>
  still(48, 44, (b, w) => {
    const x = w >> 1
    // The bark has grown round it like a lip.
    b.disk(ink, x, 20, 13, 17)
    b.disk('#8d4c47', x, 20, 12, 16)
    b.disk('#54303f', x, 21, 11, 15)
    b.disk(ink, x, 20, 9, 13)
    b.d(ink, x - 9, 20, 19, 14)
    b.disk('#e08a4c', x, 20, 8, 12)
    b.d('#e08a4c', x - 8, 20, 17, 13)
    b.disk('#ffb45e', x - 1, 20, 6, 9)
    b.disk('#ffdf85', x - 2, 18, 3, 5)
    b.d(ink, x, 8, 1, 25)
    b.d(ink, x - 8, 20, 17, 1)
    if (curtain)
      for (const side of [-1, 1])
        for (let u = 3; u < 9; u++) {
          const long = 8 + u * 2
          b.d(u % 2 ? '#a04a68' : '#7a3458', x + side * u, 33 - long, 1, long)
        }
    // Two shutters, folded back and hung on nails.
    for (const side of [-1, 1]) {
      const from = side < 0 ? x - 21 : x + 12
      b.d(ink, from - 1, 10, 11, 25)
      b.d('#6d3945', from, 11, 9, 23)
      for (let v = 13; v < 32; v += 4) b.d('#9f514b', from + 1, v, 7, 2)
      b.d('#c57351', from, 11, 9, 1)
    }
    b.d(ink, x - 14, 34, 29, 5)
    b.d('#9f514b', x - 13, 35, 27, 3)
    b.d('#ffcc87', x - 13, 35, 27, 1)
    for (const u of [-9, 8]) b.line(ink, x + u, 39, x + u * 0.6, 42, 2)
  })
const pictures = [picture(false), picture(true)]

/**
 * A lit window in the bark of the great root, with shutters and a sill. It stands `up` pixels over the floor of its
 * square. Whoever wants somebody to answer behind it puts the real one in its place.
 */
export const shutters = ({ up = 80, curtain = false, ...more } = {}) => ({
  w: 26,
  h: up + 40,
  kind: {
    layer: -4,
    light: (it) => ({ x: it.x, y: it.y - up - 20, radius: 44, hot: false }),
    paint(it, b) {
      const y = it.y - up
      pictures[curtain ? 1 : 0](b.ctx, it.x, y)
      emit(b.ctx, it.x, y - 24, 44, amber, 0.7)
    },
  },
  ...more,
})
