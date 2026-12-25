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
    tall: 64,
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
      // The tape goes round in front, both ends hang where they stop.
      const low = (u) => 46 + Math.round(10 * Math.sqrt(1 - (u / half) ** 2))
      for (let u = -half; u <= half; u++) {
        if (u > -4 && u < 13) continue
        const y = low(u)
        pen.use('#f6dfb1').line(x + u, y, x + u, y + 6)
        pen
          .use('second')
          .dot(x + u, y)
          .dot(x + u, y + 7)
        if (u % 4 === 0) pen.line(x + u, y + 1, x + u, y + (u % 12 ? 2 : 4))
      }
      for (const u of [-half, -4, 13, half]) pen.use('second').line(x + u, low(u), x + u, low(u) + 7)
    },
  },
}
