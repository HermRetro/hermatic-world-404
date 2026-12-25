import { cream } from '../kit/text/sketch.js'

// What is drawn beside the papers of texts.js, by the same names.

/** `way` is where the toe points. */
function slipper(pen, x, y, way) {
  pen
    .use('second')
    .disk(x + way * 4, y - 2, 4, 3)
    .fill([x - 8, y, x + 9, y, x + 8, y + 3, x - 7, y + 3])
  pen
    .use('ink')
    .line(x - 8, y + 3, x + 8, y + 3)
    .arc(x + way * 4, y - 2, 5, 180, 360, 4)
  pen.use(cream).disk(x + way * 4, y - 5, 2)
  pen.use('ink').ring(x + way * 4, y - 5, 2)
}

export default {
  // Nothing under her, and she is at the good part.
  moon: {
    tall: 104,
    art(pen, width) {
      const x = Math.round(width / 2) - 2
      pen.use('faint')
      for (const [u, v, h] of [
        [-32, 30, 26],
        [-25, 18, 20],
        [30, 40, 22],
        [38, 30, 16],
        [-40, 58, 14],
      ])
        pen.fill([x + u, v, x + u + 1, v, x + u + 1, v + h, x + u, v + h])
      slipper(pen, x - 9, 14, 1)
      slipper(pen, x + 17, 24, -1)
      // The chair from its side.
      pen
        .use('ink')
        .disk(x - 18, 47, 7, 8)
        .fill([x - 25, 46, x - 10, 46, x - 9, 92, x - 23, 92])
      pen
        .use('second')
        .disk(x - 18, 47, 6, 7)
        .fill([x - 24, 47, x - 11, 47, x - 10, 91, x - 22, 91])
      pen.use('ink').fill([x - 23, 77, x + 13, 77, x + 13, 95, x - 23, 95])
      pen.use('second').fill([x - 22, 78, x + 12, 78, x + 12, 94, x - 22, 94])
      pen.use('ink')
      for (const u of [-20, 8]) pen.fill([x + u, 95, x + u + 3, 95, x + u + 2, 101, x + u + 1, 101])
      // Her: a knot of hair, a jersey, long legs in stockings.
      pen
        .use('ink')
        .disk(x - 5, 45, 7, 7)
        .disk(x - 10, 36, 4, 3)
      pen.use('#f0c79a').disk(x - 2, 47, 5, 5)
      pen
        .use('ink')
        .dot(x, 47)
        .line(x + 1, 50, x + 2, 50)
      for (const [u, v] of [
        [-12, 28],
        [-8, 27],
        [-4, 31],
      ])
        pen.line(x + u, v, x - 9, 36)
      pen.use('#4f7f9a').fill([x - 10, 54, x + 1, 54, x + 4, 74, x - 9, 74])
      pen.use('ink').fill([x - 6, 71, x + 19, 69, x + 22, 73, x + 19, 77, x - 6, 78])
      pen
        .fill([x + 17, 72, x + 22, 72, x + 24, 91, x + 20, 91])
        .fill([x + 20, 89, x + 31, 91, x + 31, 94, x + 20, 94])
      // The arm of the chair lies in front, her own holds the book.
      pen
        .use('ink')
        .disk(x + 9, 73, 5, 5)
        .fill([x - 13, 68, x + 9, 68, x + 9, 79, x - 13, 79])
      pen
        .use('second')
        .disk(x + 9, 73, 4, 4)
        .fill([x - 12, 69, x + 9, 69, x + 9, 78, x - 12, 78])
      for (const v of [0, 1, 2])
        pen
          .use('#30546a')
          .line(x - 3, 59 + v, x + 5, 65 + v)
          .line(x + 5, 65 + v, x + 12, 60 + v)
      pen.use(cream).fill([x + 12, 50, x + 18, 47, x + 20, 60, x + 13, 63])
      pen.use('ink').path([x + 11, 50, x + 18, 47, x + 20, 60, x + 13, 63, x + 11, 50])
      pen.line(x + 19, 47, x + 21, 60)
    },
  },
}
