// What is drawn beside the papers of texts.js, by the same names.
export default {
  // One rail for four people of four sizes. The moustache has its own nail.
  wardrobe: {
    look: 'old',
    tall: 62,
    art(pen, width) {
      const x = Math.round(width / 2)
      const step = Math.min(34, Math.floor(width / 4))
      const at = [-1.5, -0.5, 0.5, 1.5].map((n) => x + Math.round(n * step))
      pen.use('second').fill([at[0] - 13, 2, at[3] + 13, 2, at[3] + 13, 7, at[0] - 13, 7])
      // Each one hangs by its crown.
      for (const u of at)
        pen
          .use('ink')
          .line(u, 7, u, 11)
          .arc(u + 2, 11, 2, 0, 180)
      const [top, bowler, large, cap] = at
      pen.fill([top - 7, 14, top + 8, 14, top + 6, 34, top - 5, 34]).disk(top, 35, 10, 1)
      pen.use('faint').fill([top - 5, 30, top + 6, 30, top + 6, 32, top - 5, 32])
      pen.use('second').disk(bowler, 24, 8, 9)
      pen.use('#a3b47c').fill([bowler - 9, 30, bowler + 10, 30, bowler + 10, 36, bowler - 9, 36])
      pen.use('ink')
      for (const v of [0, 1, 2])
        pen.curve([bowler - 11, 26 + v, bowler - 7, 30 + v, bowler + 7, 30 + v, bowler + 11, 26 + v])
      // A light one with a feather.
      pen.use('ink').disk(large, 23, 7, 8).disk(large, 31, 12, 4)
      pen.use('#cfd9a0').disk(large, 23, 6, 7).disk(large, 31, 11, 3)
      pen.use('ink').fill([large - 6, 25, large + 7, 25, large + 7, 28, large - 6, 28])
      pen.fill([large + 4, 27, large + 5, 18, large + 11, 10, large + 11, 19])
      // A flat cap with a button.
      pen.fill([cap - 8, 17, cap, 14, cap + 8, 17, cap + 11, 24, cap + 9, 29, cap - 9, 29, cap - 10, 23])
      pen.fill([cap - 9, 28, cap + 3, 28, cap - 8, 33, cap - 13, 32])
      pen
        .use('faint')
        .line(cap, 17, cap - 5, 25)
        .line(cap, 17, cap + 5, 25)
      pen.use('ink')
      // Where a face would be.
      const lip = 50
      for (const side of [-1, 1]) {
        pen.disk(cap + side * 4, lip, 4, 2)
        pen.curve([cap + side * 5, lip + 1, cap + side * 10, lip + 1, cap + side * 12, lip - 4])
        pen.curve([cap + side * 5, lip, cap + side * 9, lip, cap + side * 12, lip - 4])
      }
    },
  },
  desk: {
    look: 'old',
    tall: 66,
    art(pen, width) {
      const x = Math.round(width / 2)
      // The blotter, the slip, and a pencil right across it.
      pen.use('#8ea26d').fill([x - 52, 4, x + 53, 4, x + 53, 63, x - 52, 63])
      pen.use('ink').box(x - 52, 4, 104, 58)
      for (const [u, v, a, c] of [
        [-1, 4, 1, 1],
        [1, 4, -1, 1],
        [-1, 62, 1, -1],
        [1, 62, -1, -1],
      ]) {
        const corner = x + u * 52
        pen.use('second').fill([corner, v, corner + a * 11, v, corner, v + c * 11])
      }
      pen.use('#cfd9a0').fill([x - 31, 18, x + 26, 12, x + 32, 46, x - 25, 53])
      pen.use('ink').path([x - 31, 18, x + 26, 12, x + 32, 46, x - 25, 53, x - 31, 18])
      pen
        .use('second')
        .path([x - 24, 24, x - 2, 22])
        .path([x - 23, 30, x - 10, 29])
      // The pencil.
      const [a, b] = [x - 38, 47]
      const [c, d] = [x + 34, 20]
      pen.use('ink').fill([a, b - 4, c, d - 4, c + 3, d + 3, a + 3, b + 4])
      pen.use('#cfd9a0').fill([a + 6, b - 4, c - 3, d - 1, c - 2, d + 1, a + 7, b - 1])
      pen.use('second').fill([c - 6, d - 1, c + 1, d - 3, c + 3, d + 2, c - 4, d + 4])
      pen.use('ink').fill([a + 1, b - 4, a + 4, b + 4, a - 10, b + 4])
      pen.use('#cfd9a0').fill([a, b - 2, a + 2, b + 2, a - 6, b + 3])
    },
  },
}
