import { cream } from '../kit/text/sketch.js'

// What is drawn beside the papers of texts.js, by the same names. Etta draws the way she sews: one
// even line and nothing twice. Every fish on a card has an outline of its own.
const paper = '#f3e0bb'

const steel = '#a9bcc9'

/** Even stitches along a line through many points. */
function sew(pen, points, long = 5, gap = 3) {
  let step = 0
  for (let i = 2; i < points.length; i += 2) {
    const [x, y, X, Y] = points.slice(i - 2, i + 2)
    const way = Math.round(Math.hypot(X - x, Y - y))
    for (let n = 0; n < way; n++)
      if (step++ % (long + gap) < long)
        pen.dot(Math.round(x + ((X - x) * n) / way), Math.round(y + ((Y - y) * n) / way))
  }
  return pen
}

/** The same points from the last to the first. */
const turned = (all, n, i, points) => (i % 2 ? all : [...all, n, points[i + 1]])

const ground = (pen, width, y) => pen.line(4 - (width >> 1), y, (width >> 1) - 5, y)

const eye = (pen, x, y) => pen.use(cream).disk(x, y, 3).use().ring(x, y, 3).dot(x, y, 1)

const cross = (pen, x, y) => pen.line(x - 2, y - 2, x + 2, y + 2).line(x + 2, y - 2, x - 2, y + 2)

export default {
  // Two pieces with one burnt edge each, and the one stitch that holds them.
  stitching: {
    tall: 62,
    art(pen, width) {
      pen.from(width >> 1)
      const torn = [1, 4, 2, 6, 3, -1, 2, -3, -1, 3, 0]
      const edge = (off) => torn.flatMap((n, i) => [off + n, 3 + i * 5])
      for (const side of [-1, 1]) {
        const far = side * 50
        pen.use('#e2c79d').fill([far, 3, ...edge(side * 2), far, 53])
        // The writing ran across before it was two.
        for (const y of [15, 40]) pen.use('#cfa982').line(side * 15, y, side * 43, y)
        // Brown first, then black, as paper burns.
        for (const [tone, near, wide] of [
          ['#d9a878', 2, 7],
          ['#8a5a4c', 2, 4],
          ['ink', 1, 2],
        ])
          for (let i = 1; i < torn.length; i++)
            for (let v = 0; v < 5; v++) {
              const x = Math.round(torn[i - 1] + ((torn[i] - torn[i - 1]) * v) / 5) + side * near
              const ragged = (i * 3 + v * 5) % 3
              pen.use(tone).dotted([x, i * 5 + v - 2, x + side * (wide + ragged), i * 5 + v - 2], 1)
            }
        pen
          .use()
          .ruler()
          .line(far, 3, side * 6, 3)
          .line(far, 53, side * 6, 53)
          .ruler(false)
      }
      // The paper is drawn together a little round each hole.
      for (const side of [-1, 1])
        for (const a of [-0.7, 0, 0.7]) {
          const [x, y] = [side * 20, 29 - side * 2]
          const at = (r) => [x + Math.round(Math.cos(a) * r) * side, y + Math.round(Math.sin(a) * r)]
          pen.use('#a97f5f').line(...at(7), ...at(11))
        }
      pen.use().disk(-22, 31, 2, 3).disk(22, 27, 2, 3)
      for (let x = -21; x <= 21; x++) {
        const y = 31 - Math.round((x + 21) / 10.5)
        pen.use().dotted([x, y - 3, x, y + 3], 1)
        pen.use(cream).dotted([x, y - 2, x, y + 2], 1)
        // Two strands, turned about each other.
        if ((x + 21) % 6 < 3) pen.use('#cfa982').dot(x, y + 1 - ((x + 21) % 6))
      }
    },
  },

  balloons: {
    tall: 62,
    art(pen, width) {
      pen.from(width >> 1)
      pen.use('faint').water(-40, 5, 80)
      pen.use()
      for (let i = 0; i < 14; i++) {
        const a = ((i + 0.5) / 14) * Math.PI * 2
        const at = (r) => [Math.round(Math.sin(a) * r), 32 - Math.round(Math.cos(a) * r)]
        pen.path([...at(17), ...at(20)])
      }
      pen.use(cream).disk(0, 32, 16).use().ring(0, 32, 16)
      // The nose, with its mouth open, and the tail straight below it.
      pen.use(cream).disk(0, 15, 4, 3).use().ring(0, 14, 4, 3).line(-2, 13, 2, 13)
      pen.fill([-2, 48, 2, 48, 8, 60, 0, 56, -8, 60])
      eye(pen, 7, 24)
      pen.use('second').fill([-3, 33, -10, 41, 1, 41])
    },
  },

  potatoes: {
    tall: 44,
    art(pen, width) {
      pen.from(width >> 1)
      const body = [-36, 33, -28, 27, -8, 24, 12, 26, 28, 32, 28, 35, -34, 35]
      pen.use(cream).fill(body).use().curve(body.slice(0, 10)).line(-36, 33, -31, 35)
      pen.fill([26, 32, 40, 26, 37, 32, 41, 36, 27, 35])
      pen.use('second')
      for (const [n, x] of [-17, -10, -3, 4, 12].entries()) pen.disk(x, n % 2 ? 29 : 31, 1)
      for (const x of [-27, -18]) {
        pen.use().line(x, 27, x, 22)
        eye(pen, x, 20)
      }
      pen.line(-34, 32, -28, 32)
      ground(pen, width, 37)
      for (const x of [-46, 46]) pen.use('faint').disk(x, 41, 2, 1)
    },
  },

  moths: {
    tall: 68,
    art(pen, width) {
      pen.from(width >> 1)
      pen.use('faint')
      for (const x of [-1, 1]) for (const y of [-6, 0, 6]) pen.line(x * 8, 17 + y, x * 12, 17 + y * 1.5)
      pen.use().line(0, 0, 0, 9).fill([-2, 9, 2, 9, 5, 14, -5, 14])
      pen.use('second').disk(0, 17, 3)
      for (const side of [-1, 1]) {
        const at = (points) => points.map((n, i) => (i % 2 ? n : side * n))
        const wing = at([4, 40, 14, 22, 28, 9, 44, 6, 48, 16, 45, 30, 34, 42, 18, 48, 4, 46])
        pen.use(cream).fill(wing).use().curve(wing)
        pen
          .disk(side * 35, 20, 5)
          .use(paper)
          .disk(side * 35, 20, 2)
        pen.use('second').curve(at([12, 40, 24, 38, 37, 31]))
        pen.use().curve(at([2, 34, 5, 29, 9, 27]))
      }
      const body = [0, 29, 5, 33, 7, 40, 5, 48, 1, 56, -1, 56, -5, 48, -7, 40, -5, 33, 0, 29]
      pen.use(cream).fill(body).use().path(body).dot(-3, 37).dot(3, 37)
      pen.arc(0, 43, 3, 30, 150).arc(0, 48, 3, 30, 150)
      pen.fill([-1, 55, 1, 55, 10, 67, 0, 62, -10, 67])
    },
  },

  hermits: {
    tall: 60,
    art(pen, width) {
      pen.from(width >> 1)
      pen.use('faint')
      for (let row = 0; row < 5; row++) {
        pen.line(-50, 2 + row * 14, 50, 2 + row * 14)
        for (let x = row % 2 ? -48 : -34; x < 50 && row < 4; x += 27)
          pen.line(x, 3 + row * 14, x, 15 + row * 14)
      }
      pen.use().fill([-15, 14, 18, 14, 18, 47, -15, 47])
      // It comes out as far as its first fin.
      const body = [-28, 32, -22, 24, -10, 20, 6, 20, 16, 22, 16, 41, 6, 43, -10, 43, -22, 39]
      pen.use(cream).fill(body)
      pen.use()
      pen.curve([-28, 32, -22, 24, -10, 20, 6, 20, 16, 22])
      pen.curve([-28, 32, -22, 39, -10, 43, 6, 43, 16, 41])
      pen.fill([-10, 21, -6, 20, -6, 43, -10, 43])
      pen.fill([0, 20, 4, 20, 4, 43, 0, 43])
      eye(pen, -17, 28)
      pen.line(-26, 34, -21, 34)
    },
  },

  whales: {
    tall: 54,
    art(pen, width) {
      pen.from(width >> 1)
      const whale = [
        -18, 32, -16, 26, -8, 23, 2, 25, 9, 27, 13, 21, 16, 21, 15, 30, 9, 36, -2, 39, -13, 38,
      ]
      pen.fill(whale)
      pen.fill([14, 22, 7, 16, 5, 11, 12, 14, 15, 17, 18, 13, 25, 11, 22, 17])
      pen.use(cream).fill([-17, 33, -4, 34, 3, 36, -3, 38, -12, 37])
      pen.dot(-11, 29)
      pen.use('second').water(-48, 38, 28).water(18, 38, 28)
    },
  },

  // The one that is sewn and not drawn. Its thread comes in with a knot and leaves with a needle.
  otherSide: {
    tall: 58,
    art(pen, width) {
      pen.from(width >> 1)
      pen.fill([-52, 3, 52, 3, 52, 55, -52, 55]).use(cream)
      pen.disk(-47, 45, 1)
      sew(pen, [-44, 45, -34, 42, -28, 32])
      const back = [-28, 28, -20, 18, -8, 12, 4, 14, 14, 22, 22, 28]
      const belly = [-28, 31, -20, 40, -8, 46, 4, 44, 14, 36, 22, 28]
      sew(pen, [...back, 38, 14])
      sew(pen, [...belly, 34, 42])
      sew(pen, [38, 16, 33, 28, 36, 42])
      // Her needle still hangs on the last stitch.
      pen
        .curve([36, 44, 37, 34, 42, 27, 47, 31])
        .use(steel)
        .fill([43, 52, 46, 30, 48, 27, 48, 31, 45, 52])
      pen.use().line(47, 31, 47, 32)
      pen.use(cream)
      cross(pen, -18, 26)
      for (const y of [22, 29, 36]) cross(pen, 2, y)
    },
  },

  library: {
    tall: 66,
    art(pen, width) {
      pen.from(width >> 1)
      pen.use('second').fill([-14, 12, -3, 2, 9, 14])
      const body = [-26, 24, -20, 14, -6, 9, 8, 13, 18, 24, 14, 40, -22, 40]
      pen.use(cream).fill(body).use().curve([-22, 38, -26, 24, -20, 14, -6, 9, 8, 13, 18, 24, 14, 38])
      pen.fill([17, 20, 32, 8, 29, 19, 33, 28, 16, 26])
      // Half-moon glasses, because of the forms.
      pen.arc(-15, 20, 5, 0, 180).line(-20, 20, 0, 20).dot(-16, 22)
      pen.line(-25, 29, -18, 30)
      pen.use('second').fill([-4, 25, 7, 30, -2, 36])
      // The desk.
      pen.use(cream).fill([-40, 40, 40, 40, 40, 63, -40, 63]).use()
      pen.box(-44, 37, 88, 3).box(-40, 40, 80, 23).box(-16, 45, 32, 12)
      ground(pen, width, 64)
      pen.line(-38, 36, -38, 24).arc(-38, 25, 6, 180, 360).line(-44, 25, -32, 25)
      for (const v of [32, 34, 36]) pen.line(25, v, 38, v)
    },
  },

  tank: {
    tall: 68,
    art(pen, width) {
      pen.from(width >> 1)
      pen.use(cream).fill([-2, 14, 48, 14, 48, 54, -2, 54])
      pen.use().box(-2, 6, 50, 48)
      pen.use('second').water(1, 14, 46)
      pen.use().curve([0, 50, 16, 47, 32, 50, 46, 48])
      pen.use('second')
      for (const x of [22, 28, 35])
        for (const i of [0, 1])
          pen.curve([x + i, 48, x - 3 + i, 40, x + 2 + i, 32, x - 1 + i, 50 - x + 6])
      pen.use().ring(8, 32, 1).ring(11, 25, 2)
      ground(pen, width, 65).box(-4, 55, 54, 9)
      // As large as life, on the dry side.
      const body = [-4, 34, -9, 25, -21, 20, -33, 26, -38, 34, -33, 42, -21, 47, -9, 42]
      pen.use('second').fill([-28, 23, -20, 14, -13, 22])
      pen
        .use(cream)
        .fill(body)
        .use()
        .curve([...body, -4, 34])
      pen.fill([-37, 34, -50, 23, -47, 34, -50, 45])
      pen.use(cream).disk(-13, 30, 5).use().ring(-13, 30, 5).disk(-11, 30, 2)
      pen.line(-7, 38, -12, 38)
      pen.use('second').fill([-21, 36, -30, 33, -29, 41])
    },
  },

  // The same going in and coming out.
  visitor: {
    tall: 72,
    art(pen, width) {
      pen.from(width >> 1)
      // Hair, and then the face is left out of it.
      pen.disk(0, 19, 14, 13).fill([-14, 18, -4, 30, -2, 38, -12, 37, -17, 32])
      pen.use(paper).fill([4, 15, 13, 13, 13, 20, 17, 24, 13, 26, 11, 32, 1, 32])
      pen.use().line(14, 17, 17, 23).line(17, 24, 13, 25).line(13, 26, 11, 31)
      pen.line(11, 32, 2, 32).dot(9, 21).dot(9, 22).line(10, 28, 12, 28)
      pen.use('second')
      for (const r of [15, 16]) pen.arc(0, 19, r, 180, 330, r)
      pen.disk(0, 22, 5, 6).use(cream).disk(0, 22, 2, 3)
      // A coat, one arm, a step.
      pen.use().fill([-5, 34, 6, 34, 11, 54, -11, 54])
      pen.use(cream).line(0, 38, 2, 48)
      pen.use()
      for (const i of [0, 1]) pen.path([-5 + i, 54, -11 + i, 66]).path([5 + i, 54, 10 + i, 66])
      pen.line(-11, 67, -6, 67).line(10, 67, 16, 67)
      ground(pen, width, 69)
      const end = (width >> 1) - 7
      pen.dotted([-end, 60, -18, 60], 5).dotted([18, 60, end, 60], 5)
    },
  },

  // The last picture of the book, with a frame as pictures in books have.
  chair: {
    tall: 104,
    art(pen, width, tall) {
      pen.from(width >> 1)
      const floor = 90
      pen.box(-52, 1, 104, tall - 3)
      // The hall: its vault and two windows as high as a house.
      pen.use('faint')
      pen.arc(-24, 30, 25, 180, 360).arc(26, 30, 25, 180, 360)
      pen.use()
      for (const x of [-38, -10])
        pen
          .arc(x, 22, 9, 180, 360)
          .line(x - 9, 22, x - 9, 56)
          .line(x + 9, 22, x + 9, 56)
          .line(x - 9, 56, x + 9, 56)
          .use('faint')
          .line(x, 15, x, 55)
          .line(x - 7, 34, x + 7, 34)
          .use()
      // The hearth on the right.
      pen.box(24, 44, 24, 46).box(21, 39, 29, 5)
      pen.fill([28, 62, 44, 62, 44, 90, 28, 90])
      pen.use('second').fill([30, 89, 33, 76, 36, 81, 38, 70, 43, 89])
      pen.use().line(-50, floor, 50, floor)
      // The armchair, and who sleeps in it.
      const x = -12
      const back = [x - 18, 72, x - 20, 54, x - 13, 45, x, 42, x + 13, 45, x + 20, 54, x + 18, 72]
      pen
        .use(cream)
        .fill(back)
        .fill([x - 24, 72, x + 24, 72, x + 24, 88, x - 24, 88])
      pen.use().path(back)
      for (const side of [-1, 1])
        pen.path([x + side * 15, 86, x + side * 15, 72, x + side * 24, 72, x + side * 24, 88])
      pen.line(x - 24, 87, x + 24, 87)
      pen
        .disk(x + 4, 60, 7, 6)
        .use(paper)
        .disk(x + 3, 62, 5, 4)
      pen
        .use()
        .line(x - 1, 62, x + 1, 62)
        .line(x + 5, 63, x + 7, 63)
      pen.use('second').fill([x - 6, 69, x + 9, 69, x + 13, 85, x - 12, 85])
      pen.use(cream).fill([x - 10, 76, x, 79, x + 10, 76, x + 10, 82, x, 85, x - 10, 82])
      pen
        .use()
        .path([x - 10, 76, x, 79, x + 10, 76, x + 10, 82, x, 85, x - 10, 82, x - 10, 76])
        .line(x, 79, x, 85)
    },
  },
}
