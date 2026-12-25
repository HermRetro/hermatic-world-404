import { cream } from '../kit/text/sketch.js'

// What is drawn beside the papers of texts.js, by the same names.

/** Headphones from the front, `r` wide to either side. */
function phones(pen, x, y, r) {
  pen.use()
  for (const i of [0, 1]) pen.arc(x, y, r - i, 180, 360)
  for (const side of [-1, 1]) {
    const u = x + side * (r - 1)
    pen.use().line(u, y, u, y + 3)
    pen
      .use('second')
      .disk(u - side, y + Math.round(r * 0.45), Math.round(r * 0.28), Math.round(r * 0.45))
  }
}

export default {
  // Six lines for six guests. The host did not know the last name and knew the guest.
  guests: {
    tall: 74,
    art(pen, width) {
      pen.from(width >> 1)
      for (const [n, long] of [38, 27, 31, 44, 34].entries()) {
        const y = 6 + n * 10
        pen.use().dot(-42, y - 2)
        const name = []
        for (let x = 0; x <= long; x += 3) name.push(-34 + x, y - ((x * (n + 3)) % 5) - (x % 9 ? 0 : 2))
        pen.path(name)
        pen.use('faint').line(-46, y + 2, 46, y + 2)
      }
      pen.use().dot(-42, 61)
      phones(pen, -22, 62, 11)
      pen.use('faint').line(-8, 70, 46, 70)
    },
  },

  // The card as it stood on the table, at the place that stayed empty.
  sixthPlace: {
    tall: 88,
    art(pen, width) {
      pen.from(width >> 1)
      pen.use('faint').fill([32, 10, 46, 72, 38, 72])
      pen.use().path([32, 10, 46, 72, 41, 72])
      pen.use(cream).fill([-32, 10, 32, 10, 40, 74, -40, 74])
      pen.use().path([-32, 10, 32, 10, 40, 74, -40, 74, -32, 10])
      phones(pen, 0, 42, 18)
      pen.use().line(5 - (width >> 1), 80, (width >> 1) - 6, 80)
    },
  },
}
