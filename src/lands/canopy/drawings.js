import { straw } from '../kit/text/tints.js'

// What is drawn beside the papers of texts.js, by the same names.
export default {
  // Luz, some years after the first crayon pages.
  ropeway: {
    look: 'child',
    tall: 72,
    art(pen, width) {
      const ground = 68
      const [size, step] = [11, 14]
      const x = width - 32
      pen.use('ink').line(1, ground, width - 3, ground)
      for (const [row, many] of [4, 3, 2, 1].entries())
        for (let i = 0; i < many; i++) {
          const u = x - Math.round((many * step) / 2) + i * step + (row === 1 ? 3 : 0)
          pen.box(u, ground - 1 - size - row * step, size, size)
        }
      // The hut, and what runs out of it.
      pen.use('ink').box(4, ground - 17, 18, 17)
      pen.path([1, ground - 17, 13, ground - 28, 25, ground - 17])
      pen.use('second').fill([10, ground - 11, 17, ground - 11, 17, ground, 10, ground])
      pen.glue(0, 0, (b) => {
        const [from, to] = [24, x - 3]
        for (let u = from; u <= to; u++) {
          const way = (u - from) / (to - from)
          b.d('#3d7f92', u, 46 - 36 * way + 16 * way * (1 - way), 1, 2)
        }
      })
    },
  },
  // Measured by a hatter, from below. It is a large head.
  hatShop: {
    look: 'torn',
    tall: 72,
    art(pen, width) {
      const x = Math.round(width / 2)
      const half = 44
      pen
        .use('ink')
        .curve([
          x - half,
          46,
          x - 40,
          32,
          x - 27,
          17,
          x - 8,
          9,
          x + 12,
          11,
          x + 29,
          21,
          x + 40,
          34,
          x + half,
          46,
        ])
      pen.tree(x + 11, 11, 11)
      for (const [u, v] of [
        [-20, 27],
        [18, 25],
        [-31, 39],
        [2, 38],
      ])
        for (const way of [-1, 0, 1]) pen.dotted([x + u + way * 2, v, x + u + way * 3, v - 3], 1)
      // The tape goes round in front. One end hangs, and the other is a hand away from it.
      const low = (u) => 44 + Math.round(9 * Math.sqrt(1 - (u / half) ** 2))
      const band = (u, y) => {
        pen.use(straw).line(u, y, u, y + 9)
        return pen
          .use('ink')
          .dot(u, y)
          .dot(u, y + 10)
      }
      pen.ruler()
      for (let u = -half; u <= half; u++) {
        if (u > -7 && u < 14) continue
        const y = low(u)
        band(x + u, y)
        if (u % 4 === 0) pen.line(x + u, y + 1, x + u, y + (u % 12 ? 2 : 3))
      }
      for (let i = 0; i < 9; i++) band(x - 6 + i, low(-6) + Math.round(i * i * 0.11))
      for (const [u, y] of [
        [-half, low(-half)],
        [3, low(-6) + 7],
        [14, low(14)],
        [half, low(half)],
      ])
        pen.use('second').fill([x + u - 1, y, x + u + 1, y, x + u + 1, y + 11, x + u - 1, y + 11])
      pen.use('second').words('1', x + 18, low(18) + 4)
      pen.words('2', x + 30, low(31) + 4)
      pen.words('87', x - 32, low(-28) + 3).words('88', x - 18, low(-14) + 4)
    },
  },
}
