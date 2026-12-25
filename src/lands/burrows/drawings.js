import { cream } from '../kit/text/tints.js'

// What is drawn beside the papers of texts.js, by the same names.

/** A jar with its lid tied down. `x` is its middle, it stands on `y`. */
function jar(pen, x, y) {
  pen.use('ink').path([x - 7, y - 27, x - 10, y - 22, x - 10, y - 1, x - 8, y, x + 8, y, x + 10, y - 1])
  pen.path([x + 10, y - 1, x + 10, y - 22, x + 7, y - 27])
  pen.fill([x - 8, y - 32, x + 9, y - 32, x + 9, y - 27, x - 8, y - 27])
}

/** `y` is where it stands. */
function candle(pen, x, y) {
  pen.use('second').fill([x - 1, y - 6, x + 1, y - 6, x + 1, y, x - 1, y])
  pen
    .use('#e0872f')
    .dot(x, y - 8, 2)
    .dot(x, y - 10)
}

export default {
  plums: {
    look: 'cookery',
    tall: 62,
    art(pen, width) {
      const x = Math.round(width / 2)
      const shelf = 50
      for (const at of [-42, -20, 2]) {
        const pears = at > 0
        jar(pen, x + at, shelf)
        if (pears)
          for (const [u, v] of [
            [-4, -7],
            [4, -7],
            [0, -18],
          ]) {
            pen.use('#d3a23f').disk(x + at + u, shelf + v + 2, 3)
            pen.fill([
              x + at + u - 1,
              shelf + v - 4,
              x + at + u + 2,
              shelf + v - 4,
              x + at + u + 3,
              shelf + v + 1,
            ])
            pen.dot(x + at + u, shelf + v - 3, 2)
            pen.use('ink').line(x + at + u, shelf + v - 6, x + at + u + 1, shelf + v - 5)
          }
        else
          for (const [u, v] of [
            [-4, -5],
            [4, -5],
            [0, -12],
            [-5, -18],
            [5, -18],
          ])
            pen.use('second').disk(x + at + u, shelf + v, 3)
      }
      pen
        .use('ink')
        .line(x - 53, shelf + 2, x + 14, shelf + 2)
        .line(x - 53, shelf + 5, x + 14, shelf + 5)
      // The way in, and a bite of the knife out of its frame.
      const post = x + 25
      const nick = 27
      pen.use(cream).fill([post, 1, x + 53, 1, x + 53, 61, post, 61])
      pen.use('faint').fill([post + 8, 8, x + 46, 8, x + 46, 61, post + 8, 61])
      pen.use('ink').ruler()
      pen.path([post, 61, post, 1, x + 53, 1, x + 53, 61]).line(x + 20, 61, x + 53, 61)
      pen.path([post + 8, 61, post + 8, 8, x + 46, 8, x + 46, 61])
      pen.fill([post, nick - 7, post + 8, nick, post, nick + 9])
      pen.use('#3f7da0').fill([post - 5, nick, post + 16, nick, post + 16, nick + 2, post - 5, nick + 2])
    },
  },
  // Rather like a hill itself, with a road of candles.
  birthday: {
    tall: 88,
    art(pen, width) {
      const x = Math.round(width / 2)
      const [top, foot] = [14, 76]
      const half = (y) => 25 + Math.round((y - top) * 0.32)
      pen
        .use('faint')
        .fill([x - half(top), top, x + half(top), top, x + half(foot), foot, x - half(foot), foot])
      pen.disk(x, foot, half(foot), 3)
      pen.use('ink')
      pen.line(x - half(top), top, x - half(foot), foot).line(x + half(top), top, x + half(foot), foot)
      pen.arc(x, foot, half(foot), 0, 180, 4)
      for (const [n, y] of [35, 56].entries()) {
        const [from, to] = [x - half(y), x + half(y + 8)]
        const at = (u) => Math.round(y + 7 * u + 5 * Math.sin(u * Math.PI))
        const road = []
        for (let i = 0; i <= 8; i++) road.push(Math.round(from + ((to - from) * i) / 8), at(i / 8))
        pen.use('second').path(road)
        const many = 5 + n
        for (let i = 0; i < many; i++) {
          const u = (i + 0.5) / many
          const v = Math.round(from + (to - from) * u)
          candle(pen, v, at(u))
        }
      }
      // Icing runs over the edge, and the road begins on top.
      const icing = [x - 27, 13, x - 26, 20, x - 20, 21, x - 17, 17, x - 11, 18, x - 9, 24, x - 4, 24]
      icing.push(
        x - 2,
        19,
        x + 6,
        19,
        x + 9,
        22,
        x + 13,
        22,
        x + 16,
        18,
        x + 21,
        19,
        x + 24,
        22,
        x + 27,
        18,
      )
      pen
        .use(cream)
        .disk(x, 13, 26, 5)
        .fill([...icing, x + 27, 13])
      pen
        .use('ink')
        .arc(x, 13, 27, 180, 360, 5)
        .path([...icing, x + 27, 13])
      for (const u of [-16, -1, 14]) candle(pen, x + u, 14)
      // The plate.
      pen
        .use('ink')
        .line(x - 53, 79, x + 53, 79)
        .line(x - 53, 79, x - 46, 83)
      pen.line(x + 53, 79, x + 46, 83).line(x - 46, 83, x + 46, 83)
    },
  },
}
