// What is drawn beside the papers of texts.js, by the same names.
export default {
  // Neat and official. Only the door has not been told which way is up.
  envelope: {
    look: 'postcard',
    tall: 66,
    art(pen, width) {
      const x = Math.round(width / 2)
      const ground = 60
      pen.use('faint').fill([x - 45, 22, x, 3, x + 45, 22])
      pen.use('ink').box(x - 41, 22, 82, ground - 22)
      pen.path([x - 46, 22, x, 2, x + 46, 22, x - 46, 22])
      pen.words('POST', x + 1, 13, { align: 'center' })
      for (const side of [-29, 29]) {
        pen.box(x + side - 6, 28, 12, 13)
        pen.line(x + side, 28, x + side, 41).line(x + side - 6, 34, x + side + 6, 34)
      }
      // Its round top looks west, the hinges are on the floor.
      pen
        .use('second')
        .fill([x - 9, 43, x + 18, 43, x + 18, 59, x - 9, 59, x - 14, 55, x - 16, 51, x - 14, 47])
      pen
        .use('ink')
        .line(x - 8, 43, x + 18, 43)
        .line(x + 18, 43, x + 18, ground)
      pen.arc(x - 8, 51, 9, 90, 270, 8)
      pen.use('faint').box(x + 4, 47, 10, 8)
      pen
        .arc(x - 6, 51, 5, 90, 270, 4)
        .line(x - 6, 47, x - 1, 47)
        .line(x - 1, 47, x - 1, 55)
      pen.line(x - 6, 55, x - 1, 55).dot(x + 2, 45, 1)
      pen.use('ink').line(4, ground, width - 5, ground)
      // The box for letters stands straight.
      pen
        .box(x + 45, 42, 7, 9)
        .line(x + 47, 45, x + 50, 45)
        .line(x + 48, 51, x + 48, ground)
    },
  },
}
