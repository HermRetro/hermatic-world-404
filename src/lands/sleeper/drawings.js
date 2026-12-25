import { mirrored, placed } from '../kit/text/sketch.js'
import { cream } from '../kit/text/tints.js'

// What is drawn beside the papers of texts.js, by the same names.
const yellow = '#edb64c'
const green = '#7d9a5d'
const heart = '#b9c987'

function cabbage(pen, x, y, r) {
  pen.use(green).disk(x, y, r, r - 1)
  pen.use().ring(x, y, r, r - 1)
  // Two leaves lie round the heart.
  pen.arc(x - r, y + 2, r, 300, 385).arc(x + r, y + 2, r, 155, 240)
  pen.use(heart).disk(x, y - 1, Math.round(r * 0.45))
  pen
    .use()
    .ring(x, y - 1, Math.round(r * 0.45))
    .arc(x + 1, y, 2, 170, 300)
    .line(x, y + 4, x, y + r - 2)
}

export default {
  // Burl draws the bass better than anything else, and the carriage because it has to sit somewhere.
  tenth: {
    tall: 79,
    art(pen, width) {
      pen.from(width >> 1)
      pen.use(cream).fill([-36, 26, 36, 26, 36, 76, -36, 76])
      pen.use().path([-36, 76, -36, 30, -32, 25, 32, 25, 36, 30, 36, 76])
      for (const x of [-26, 26]) for (const y of [33, 45]) pen.dot(x, y)
      pen.use('faint').fill([-39, 62, 39, 62, 39, 71, -39, 71]).use().box(-39, 62, 78, 9)
      pen.line(-50, 77, 50, 77)
      const half = [3, 22, 10, 26, 14, 33, 12, 40, 9, 44, 11, 49, 17, 55, 18, 63, 14, 70, 4, 72]
      pen.use('second').fill(mirrored(half))
      pen.use().curve(mirrored(half)).fill([-2, 6, 2, 6, 2, 34, -2, 34])
      // The scroll with its four pegs.
      pen.ring(0, 4, 3).line(-6, 7, 6, 7).line(-6, 11, 6, 11)
      for (const side of [-1, 1]) pen.curve([side * 7, 51, side * 9, 53, side * 7, 57, side * 9, 59])
      pen.fill([-5, 57, 5, 57, 5, 58, -5, 58])
      for (const x of [-3, -1, 1, 3]) pen.line(x, 34, x, 66)
      // Its ticket, with a hole in it. One end is behind the strings, the other sticks out.
      const ticket = (points) => placed(points, 0, 42, -12)
      pen.use().fill(ticket([-6, -6, 22, -6, 22, 6, -6, 6]))
      pen.use(yellow).fill(ticket([-5, -5, 21, -5, 21, 5, -5, 5]))
      pen.use().disk(...ticket([17, 0]), 1)
      pen.ruler().line(...ticket([6, -2]), ...ticket([12, -2]))
      pen.line(...ticket([6, 1]), ...ticket([12, 1]))
      for (const x of [-3, -1, 1, 3]) pen.line(x, 34, x, 54)
    },
  },

  // Miss Marten counts the spots, so that she knows the cow when it comes round again.
  list: {
    tall: 68,
    art(pen, width) {
      pen.from(width >> 1)
      pen.line(5 - (width >> 1), 64, (width >> 1) - 6, 64)
      const cow = [-14, 23, 34, 22, 40, 27, 40, 44, 34, 47, -8, 47, -14, 40]
      for (const x of [-8, -1, 27, 34])
        pen
          .use(cream)
          .fill([x, 42, x + 4, 42, x + 4, 62, x, 62])
          .use()
          .line(x, 46, x, 62)
          .line(x + 4, 46, x + 4, 62)
          .fill([x, 60, x + 5, 60, x + 5, 64, x, 64])
      pen
        .use(cream)
        .fill(cow)
        .use()
        .path([...cow, -14, 23])
      pen.curve([40, 25, 45, 32, 44, 46]).disk(44, 48, 1, 3)
      pen.use('second').disk(20, 49, 4, 2)
      for (const [n, x, y] of [
        [1, -4, 30],
        [2, 9, 39],
        [3, 20, 29],
        [4, 33, 38],
      ])
        pen
          .use('faint')
          .disk(x, y, 6, 5)
          .use('second')
          .ring(x, y, 6, 5)
          .use()
          .words(String(n), x - 1, y - 2)
      // The gate, and the head over it.
      for (const x of [-49, -20]) pen.use().box(x, 34, 3, 30)
      for (const y of [38, 46, 54]) pen.line(-46, y, -20, y)
      pen.line(-46, 54, -20, 38)
      // Both horns grow out of the top of her head, and an ear hangs under each.
      pen.shape([-26, 15, -30, 13, -33, 8, -32, 3, -29, 8, -24, 11], 'faint')
      pen.shape([-19, 11, -14, 9, -11, 3, -10, 8, -13, 14, -18, 16], 'faint')
      pen.shape([-15, 17, -9, 15, -5, 18, -9, 22, -15, 21], cream)
      const head = [
        -26, 12, -18, 12, -14, 17, -13, 32, -20, 32, -28, 36, -36, 36, -39, 31, -37, 26, -30, 20,
      ]
      pen.shape(head, cream)
      pen.use('faint').fill([-37, 27, -33, 25, -28, 34, -30, 36, -36, 35, -38, 31])
      pen.use().path([-33, 25, -30, 29, -29, 35]).dot(-35, 29).dot(-26, 20, 2)
    },
  },

  // What she sees when she stands at her own gate.
  attic: {
    tall: 84,
    art(pen, width) {
      pen.from(width >> 1)
      pen.box(-52, 1, 103, 80)
      pen.use('faint').fill([-6, 55, 6, 55, 20, 81, -20, 81])
      pen.use().line(-51, 55, 50, 55)
      pen.use(yellow).fill([-20, 28, 20, 28, 20, 55, -20, 55]).fill([-20, 28, 0, 13, 20, 28])
      pen.use().box(-20, 28, 40, 27)
      pen.use('second').fill([-26, 29, -4, 10, 4, 10, 26, 29, 20, 29, 0, 15, -20, 29])
      pen.fill([10, 6, 15, 6, 15, 19, 10, 15])
      pen.use().curve([13, 4, 17, 2, 21, 5, 26, 3, 31, 5])
      pen.fill([-4, 41, 4, 41, 4, 55, -4, 55])
      for (const x of [-15, 9])
        pen
          .use(cream)
          .fill([x, 34, x + 7, 34, x + 7, 41, x, 41])
          .use()
          .box(x, 34, 6, 7)
      pen.use(cream).disk(0, 24, 3).use().ring(0, 24, 3)
      pen.use(green).disk(-37, 35, 9, 10).use().ring(-37, 35, 9, 10).line(-37, 45, -37, 55)
      pen.use('second').dot(-41, 33).dot(-34, 30).dot(-35, 39)
      // Her fence, and the gate standing open.
      for (const x of [-49, -39, -29, 23, 33, 43]) {
        pen.use(cream).fill([x, 64, x + 3, 60, x + 6, 64, x + 6, 81, x, 81])
        pen.use().path([x, 81, x, 64, x + 3, 60, x + 6, 64, x + 6, 81])
      }
      pen.line(-51, 71, -22, 71).line(22, 71, 50, 71)
      for (const x of [-22, 18]) pen.fill([x, 54, x + 4, 54, x + 4, 82, x, 82]).disk(x + 2, 52, 2)
      pen.path([-17, 60, -10, 64, -10, 80, -17, 80]).line(-17, 69, -10, 72).line(-14, 62, -14, 80)
    },
  },

  // There was no more room, and the fourth cabbage was the best.
  atticAgain: {
    tall: 58,
    art(pen, width) {
      const half = width >> 1
      pen.from(half)
      const x = half - 25
      pen.use(cream).fill([x, 2, x + 21, 2, x + 21, 29, x, 29])
      pen
        .use('second')
        .box(x + 3, 5, 15, 21)
        .disk(x + 11, 13, 4)
        .line(x + 4, 21, x + 17, 21)
      pen.use()
      for (let i = 0; i <= 21; i += 3) pen.dot(x + i, 2).dot(x + i, 29)
      for (let i = 0; i <= 27; i += 3) pen.dot(x, 2 + i).dot(x + 21, 2 + i)
      pen.line(4 - half, 52, half - 5, 52)
      const [first, last] = [15 - half, half - 20]
      for (const n of [0, 1, 2]) cabbage(pen, Math.round(first + (n * (last - first - 3)) / 3), 42, 10)
      cabbage(pen, last, 37, 14)
    },
  },
}
