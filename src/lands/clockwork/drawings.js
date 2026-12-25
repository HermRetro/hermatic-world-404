import { letter, slate, straw } from '../kit/text/tints.js'
import { speck } from '../kit/paint/raster.js'

// What is drawn beside the papers of texts.js, by the same names.

// One pencil, pressed hard and less hard, and a rubber.
const [dark, soft, light, paper] = ['#7f5f5f', '#ab8570', straw, '#e0bf90']

/** A small person all in one shape, from the neck down. They stand on `y`. */
function gown(pen, x, y, wide = 5) {
  pen.fill([x - 2, y - 17, x + 3, y - 17, x + wide + 1, y - 1, x - wide, y - 1])
  return pen
}

function face(pen, x, y, r = 4) {
  pen.use(paper).disk(x, y, r)
  pen
    .use('ink')
    .ring(x, y, r)
    .dot(x - 2, y)
    .dot(x + 2, y)
  return pen
}

// Who comes out at which hour. Every one of them stands on `y`.
const hours = [
  function baker(pen, x, y) {
    gown(pen.use(soft), x, y)
    face(pen, x, y - 20)
    pen
      .use(light)
      .disk(x, y - 28, 5, 3)
      .fill([x - 3, y - 27, x + 4, y - 27, x + 4, y - 23, x - 3, y - 23])
    pen.use('ink').ring(x, y - 28, 5, 3)
    pen.use(soft).disk(x + 5, y - 10, 4, 2)
  },
  function bear(pen, x, y) {
    pen
      .use(dark)
      .disk(x, y - 8, 7, 8)
      .disk(x, y - 21, 6)
    pen.disk(x - 5, y - 27, 2).disk(x + 5, y - 27, 2)
    pen.use(paper).disk(x, y - 19, 2, 1)
    pen
      .use('ink')
      .dot(x - 3, y - 23)
      .dot(x + 3, y - 23)
      .dot(x, y - 20)
  },
  function widow(pen, x, y) {
    gown(pen.use('ink'), x, y, 7)
    pen.disk(x, y - 21, 7, 8).fill([x - 7, y - 21, x + 8, y - 21, x + 9, y - 10, x - 8, y - 10])
    pen.use(paper).disk(x, y - 20, 3, 4)
    pen
      .use('ink')
      .dot(x - 1, y - 21)
      .dot(x + 1, y - 21)
      .line(x - 1, y - 18, x + 1, y - 18)
  },
  // Nobody yet. Whoever it is has a great deal of hair.
  function nobody(pen, x, y) {
    pen.use('ink')
    pen.dotted(
      [
        x - 6,
        y - 15,
        x - 8,
        y - 22,
        x - 5,
        y - 28,
        x,
        y - 30,
        x + 5,
        y - 28,
        x + 8,
        y - 22,
        x + 6,
        y - 15,
      ],
      3,
    )
    pen.dotted([x - 3, y - 14, x - 6, y - 5, x + 6, y - 5, x + 3, y - 14], 3)
    pen.dotted([x - 2, y - 4, x - 2, y], 2).dotted([x + 2, y - 4, x + 2, y], 2)
  },
  function postman(pen, x, y) {
    gown(pen.use(dark), x, y)
    face(pen, x, y - 20)
    pen.fill([x - 4, y - 28, x + 5, y - 28, x + 5, y - 23, x - 6, y - 23])
    pen.line(x - 3, y - 16, x + 5, y - 9)
    pen.use(soft).fill([x + 3, y - 10, x + 9, y - 10, x + 9, y - 4, x + 3, y - 4])
  },
  function twins(pen, x, y) {
    for (const side of [-1, 1]) {
      const u = x + side * 5
      pen.use(side < 0 ? soft : dark).fill([u - 1, y - 15, u + 2, y - 15, u + 4, y, u - 3, y])
      pen.use(paper).disk(u, y - 19, 3)
      pen
        .use('ink')
        .ring(u, y - 19, 3)
        .dot(u + side, y - 19)
      pen.line(u - 3, y - 23, u + 3, y - 23)
    }
  },
  function sailor(pen, x, y) {
    gown(pen.use(light), x, y)
    pen
      .use(dark)
      .line(x - 3, y - 13, x + 3, y - 13)
      .line(x - 4, y - 9, x + 4, y - 9)
    pen.line(x - 5, y - 5, x + 5, y - 5)
    face(pen, x, y - 20)
    pen
      .fill([x - 5, y - 26, x + 6, y - 26, x + 6, y - 23, x - 5, y - 23])
      .line(x + 6, y - 23, x + 8, y - 19)
  },
  function king(pen, x, y) {
    gown(pen.use(soft), x, y, 7)
    face(pen, x, y - 19)
    pen
      .use(soft)
      .fill([
        x - 5,
        y - 29,
        x - 2,
        y - 26,
        x,
        y - 30,
        x + 3,
        y - 26,
        x + 6,
        y - 29,
        x + 5,
        y - 23,
        x - 4,
        y - 23,
      ])
    // He has a cold.
    pen.use('ink').dot(x, y - 18, 2)
    pen.use(light).fill([x + 2, y - 15, x + 7, y - 15, x + 6, y - 9, x + 2, y - 10])
  },
  function lamplighter(pen, x, y) {
    gown(pen.use(soft), x - 2, y, 4)
    face(pen, x - 2, y - 19, 3)
    pen.fill([x - 6, y - 25, x + 2, y - 25, x + 2, y - 22, x - 6, y - 22])
    pen.line(x + 6, y, x + 6, y - 27)
    pen.use('ink').disk(x + 6, y - 28, 2)
  },
  function nurse(pen, x, y) {
    gown(pen.use(soft), x, y, 6)
    pen.use(light).fill([x - 3, y - 12, x + 4, y - 12, x + 5, y - 2, x - 4, y - 2])
    pen
      .use('ink')
      .line(x, y - 10, x, y - 6)
      .line(x - 2, y - 8, x + 2, y - 8)
    face(pen, x, y - 20)
    pen.use(light).fill([x - 6, y - 27, x + 7, y - 27, x + 5, y - 23, x - 4, y - 23])
    pen
      .use('ink')
      .line(x - 6, y - 27, x + 6, y - 27)
      .line(x - 4, y - 23, x + 4, y - 23)
  },
  function thief(pen, x, y) {
    gown(pen.use('ink'), x - 2, y, 4)
    pen.use(paper).disk(x - 2, y - 20, 4)
    pen
      .use('ink')
      .ring(x - 2, y - 20, 4)
      .fill([x - 6, y - 22, x + 3, y - 22, x + 3, y - 19, x - 6, y - 19])
    pen
      .use(paper)
      .dot(x - 4, y - 21)
      .dot(x, y - 21)
    pen.use(soft).disk(x + 5, y - 10, 5)
    pen.use('ink').line(x + 1, y - 15, x + 4, y - 14)
  },
  function moon(pen, x, y) {
    gown(pen.use('ink'), x, y, 7)
    pen
      .use('ink')
      .disk(x, y - 23, 8)
      .use(light)
      .disk(x, y - 23, 7)
    pen
      .use('ink')
      .disk(x + 4, y - 25, 6)
      .use(paper)
      .disk(x + 5, y - 26, 5)
    pen.use('ink').dot(x - 4, y - 24)
    pen
      .use(soft)
      .fill([x - 3, y - 16, x, y - 14, x + 4, y - 16, x + 4, y - 11, x, y - 13, x - 3, y - 11])
  },
]
const roman = ['I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII']

export default {
  // Out of the toy train, over somebody's tea. The faces are as flat as noses get.
  soldiers: {
    tall: 72,
    art(pen, width) {
      const x = Math.round(width / 2)
      const step = 12
      const [left, right] = [x - 51, x + 51]
      pen.use('#8fa3b5').fill([left + 3, 5, right - 2, 5, right - 2, 47, left + 3, 47])
      for (let i = 0; i < 8; i++) {
        const u = x - 42 + i * step
        const y = 34 + (i % 3 === 1 ? 1 : 0)
        pen.use('second').fill([u - 5, y + 5, u + 6, y + 5, u + 6, 48, u - 5, 48])
        pen.use(letter).disk(u, y, 5)
        pen
          .use('ink')
          .dot(u - 2, y - 1)
          .dot(u + 2, y - 1)
          .line(u - 1, y + 2, u + 1, y + 2)
        pen.fill([u - 4, y - 16, u + 5, y - 16, u + 5, y - 4, u - 4, y - 4])
        pen.use('#e8b54a').dot(u, y - 9, 2)
      }
      pen
        .use('ink')
        .box(left, 2, right - left, 47)
        .box(left + 3, 5, right - left - 6, 41)
      pen.use('second')
      for (const side of [-1, 1]) {
        const u = side < 0 ? left : right
        pen.fill([u, 1, u - side * 11, 1, u - side * 8, 12, u - side * 3, 24, u, 26])
      }
      pen.use('ink').line(left - 1, 1, right + 1, 1)
      // The table under the window.
      pen.line(1, 66, width - 2, 66).line(1, 69, width - 2, 69)
      const cup = x + 26
      pen.fill([cup - 6, 57, cup + 7, 57, cup + 4, 65, cup - 3, 65]).ring(cup + 7, 60, 3)
      pen.line(cup - 9, 65, cup + 10, 65)
    },
  },
  sketches: {
    look: 'torn',
    tall: 88,
    art(pen, width) {
      const step = Math.min(24, Math.floor((width - 5) / 6))
      for (const [n, figure] of hours.entries()) {
        const x = Math.round(width / 2 + ((n % 6) - 2.5) * step)
        const y = n < 6 ? 32 : 77
        figure(pen, x, y)
        pen.use('ink').words(roman[n], x + 1, y + 4, { align: 'center' })
      }
    },
  },
  // Chalk. She stands behind the mountain, there is room for her there.
  snow: {
    look: 'slate',
    tall: 104,
    art(pen, width) {
      const x = Math.round(width / 2)
      const her = x - 24
      pen.use('ink')
      // Hair in a knot, a round face, a wide coat.
      pen.disk(her - 2, 5, 5, 4).disk(her, 18, 12, 11)
      pen.use(slate).disk(her + 2, 21, 9, 9)
      pen
        .use('ink')
        .arc(her - 1, 20, 2, 0, 180)
        .arc(her + 7, 20, 2, 0, 180)
        .arc(her + 3, 24, 3, 20, 160)
      pen.curve([her - 7, 30, her - 17, 38, her - 23, 60, her - 26, 84])
      pen.curve([her + 8, 31, her + 15, 34, her + 28, 36, her + 36, 35])
      pen.curve([her + 6, 42, her + 14, 45, her + 28, 43, her + 37, 40])
      pen.curve([her + 8, 44, her + 11, 56, her + 12, 66])
      // The sieve, and what is fine enough to fall through.
      const sieve = x + 27
      pen.use('second').ring(sieve, 35, 19, 4).arc(sieve, 42, 19, 0, 180, 4)
      pen.line(sieve - 19, 35, sieve - 19, 42).line(sieve + 19, 35, sieve + 19, 42)
      pen.hatch(sieve - 14, 34, 28, 3)
      pen.use('ink')
      for (let i = 0; i < 70; i++) {
        const u = Math.floor(speck(i, 1) * 35) - 17
        pen.dot(sieve + u, 49 + Math.floor(speck(i, 2) * (12 + Math.abs(u) * 0.8)))
      }
      const range = [
        2,
        96,
        x - 38,
        82,
        x - 28,
        87,
        x - 8,
        70,
        x + 6,
        80,
        x + 27,
        62,
        x + 44,
        84,
        width - 3,
        92,
      ]
      pen.use(slate).fill([...range, width - 3, 103, 2, 103])
      pen.use('ink').path(range)
      pen.fill([x + 27, 62, x + 37, 75, x + 32, 74, x + 28, 78, x + 23, 73, x + 16, 76, x + 15, 74])
      pen.fill([x - 8, 70, x - 1, 76, x - 7, 77, x - 14, 77])
    },
  },
}
