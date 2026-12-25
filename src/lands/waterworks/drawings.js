import { cream } from '../kit/text/sketch.js'

// What is drawn beside the papers of texts.js, by the same names.

// What stands on the pipes: the mark for each room, round a middle.
const marks = [
  // The tub, on its feet.
  (pen) =>
    pen.line(-7, -3, 7, -3).path([-6, -3, -5, 3, 5, 3, 6, -3]).line(-4, 4, -5, 6).line(4, 4, 5, 6),
  (pen) =>
    pen
      .arc(0, -1, 6, 180, 360)
      .line(-6, -1, -6, 6)
      .line(6, -1, 6, 6)
      .arc(0, 0, 3, 180, 360)
      .line(-3, 0, -3, 6)
      .line(3, 0, 3, 6)
      .line(-6, 6, -3, 6)
      .line(3, 6, 6, 6),
  (pen) => pen.ring(0, 0, 6).ring(0, 0, 5),
  (pen) => pen.box(-6, -6, 12, 12).line(0, -6, 0, 6).line(-6, 0, 6, 0),
]

export default {
  // Printed for a Sunday. All pipes are alike but for what stands on them.
  programme: {
    tall: 92,
    art(pen, width) {
      const apart = Math.min(32, Math.floor((width - 24) / 3.3))
      const middle = width >> 1
      pen.ruler()
      for (const [n, mark] of marks.entries()) {
        const x = middle + Math.round((n - 1.5) * apart)
        pen.from(x)
        pen.use(cream).fill([-10, 4, 11, 4, 11, 52, 3, 66, -2, 66, -10, 52])
        pen.use().path([-10, 4, -10, 52, -2, 66, 2, 66, 10, 52, 10, 4]).ring(0, 4, 10, 2)
        pen.fill([-5, 47, 6, 47, 6, 50, -5, 50]).path([-10, 52, -5, 47]).path([10, 52, 5, 47])
        mark(pen.from(x, 24).use('second'))
      }
      pen.from(middle).use()
      const end = Math.round(apart * 1.5) + 11
      pen.box(-end, 67, end * 2, 6)
      // The keys, so that nobody takes the pipes for plumbing.
      pen.use(cream).fill([-end, 74, end, 74, end + 3, 90, -end - 3, 90])
      pen.use().path([-end, 74, end, 74, end + 3, 90, -end - 3, 90, -end, 74])
      const keys = Math.floor(end / 3)
      for (let n = 0; n < keys; n++) {
        const u = Math.round(((n + 0.5) * end * 2) / keys) - end
        if (n) pen.line(u - 3, 82, u - 3, 90)
        if (n && n % 7 !== 0 && n % 7 !== 3) pen.fill([u - 4, 75, u - 1, 75, u - 1, 83, u - 4, 83])
      }
    },
  },
}
