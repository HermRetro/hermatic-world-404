import { letter } from '../kit/text/tints.js'

// What is drawn beside the papers of texts.js, by the same names.
const blue = '#3b6ea5'

export default {
  // Luz draws round the glasses themselves: a thick one, a thin one, and the one that was sat on.
  bench: {
    tall: 46,
    art(pen, width) {
      const apart = Math.min(44, (width >> 1) - 19)
      pen.from(width >> 1).use(blue)
      pen.disk(-apart, 22, 15).use(letter).disk(-apart, 22, 11).use(blue)
      pen.ring(0, 22, 13)
      const crack = [3, -14, -2, -8, 3, -2, -3, 5, 2, 9, -1, 14]
      for (const [side, y] of [
        [-1, 21],
        [1, 25],
      ]) {
        const x = apart + side * 4 - 1
        pen.path(crack.map((n, i) => (i % 2 ? y + n : x + n)))
        for (const r of [13, 14]) pen.arc(x, y, r, side < 0 ? 95 : -78, side < 0 ? 282 : 88)
      }
    },
  },
}
