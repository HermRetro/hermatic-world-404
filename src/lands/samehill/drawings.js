// What is drawn beside the papers of texts.js, by the same names.
export default {
  // A slip out of a pocket book. A wet cup has left its ring in the corner, where the name would go.
  cups: {
    look: 'torn',
    tall: 42,
    art(pen, width) {
      pen.from(width >> 1).ruler()
      pen.box(-52, 4, 103, 9).ruler(false)
      for (let n = 0; n < 8; n++) {
        const x = -46 + n * 13
        pen.use('second').disk(x, 8, 2).use()
        for (const i of [0, 1]) pen.line(x + i, 8, x + i, 22).arc(x - 3 + i, 23, 3, 0, 180, 4)
        pen.dot(x - 6, 21)
      }
    },
  },
}
