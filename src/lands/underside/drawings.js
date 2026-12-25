import { slate } from '../kit/text/tints.js'

// What is drawn beside the papers of texts.js, by the same names. Ren writes on slates, in chalk.

export default {
  slate1: {
    look: 'slate',
    tall: 72,
    art(pen, width) {
      pen.from(width >> 1)
      pen.line(5 - (width >> 1), 69, (width >> 1) - 6, 69)
      pen.path([-34, 64, -28, 68, 28, 68, 34, 64, -34, 64])
      // Two slices, something green, something between, and one bite.
      const slice = (y) => [-26, y + 8, -27, y + 3, -23, y, 22, y, 26, y + 3, 25, y + 8]
      for (const y of [36, 54]) pen.use().fill(slice(y))
      pen.use('second').curve([-29, 46, -23, 49, -16, 46, -9, 49, -2, 46, 5, 49, 12, 46, 19, 49, 28, 46])
      pen.use('faint').fill([-26, 50, 25, 50, 25, 52, -26, 52])
      pen.use(slate).disk(27, 38, 8).disk(28, 49, 7).disk(21, 45, 5)
      pen.ruler()
      for (const [x, y] of [
        [-26, 25],
        [-9, 17],
        [8, 26],
        [25, 19],
      ])
        pen
          .use()
          .disk(x, y + 2, 2, 1)
          .use('second')
          .line(x, y - 4, x, y - 13)
          .line(x - 3, y - 10, x, y - 13)
          .line(x + 3, y - 10, x, y - 13)
    },
  },

  slate2: {
    look: 'slate',
    tall: 64,
    art(pen, width) {
      pen.from(width >> 1)
      pen.line(5 - (width >> 1), 43, (width >> 1) - 6, 43)
      for (const x of [-36, 8]) {
        // Lead soles, straps, and room for thick socks.
        pen.use().fill([x, 4, x + 14, 4, x + 14, 22, x + 25, 27, x + 28, 37, x, 37])
        pen
          .use(slate)
          .fill([x + 2, 10, x + 12, 10, x + 12, 11, x + 2, 11])
          .fill([x + 2, 26, x + 15, 26, x + 15, 27, x + 2, 27])
        pen.use().fill([x - 2, 39, x + 30, 39, x + 30, 42, x - 2, 42])
        pen.use('second')
        for (const r of [5, 10, 15]) pen.arc(x + 14, 45, r, 25, 155)
      }
    },
  },

  // The three fires of this land as they stand in the sky, in their true distances. The middle one
  // hangs lowest, and it is the one nobody lit.
  slate3: {
    look: 'slate',
    tall: 40,
    art(pen, width) {
      const far = Math.min(0.75, (width - 24) / 131)
      const at = (x, y) => [Math.round((x - 65) * far), 9 + Math.round(y * far)]
      pen.from(width >> 1)
      for (const [x, y] of [at(0, 0), at(68, 21), at(131, 9)]) {
        pen.fill([
          x,
          y - 7,
          x + 2,
          y - 1,
          x + 7,
          y,
          x + 2,
          y + 2,
          x,
          y + 7,
          x - 2,
          y + 2,
          x - 7,
          y,
          x - 2,
          y - 1,
        ])
      }
      const [x, y] = at(68, 21)
      pen.fill([x - 12, y + 11, x + 12, y + 10, x + 11, y + 12, x - 11, y + 13])
    },
  },
}
