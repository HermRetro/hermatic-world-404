import { cream } from '../../kit/text/sketch.js'

// Papers of nobody's book: two slates of Sol's, in chalk, and the back of a letter from the train.

/** A star with five points. */
const shining = (pen, x, y, r) => {
  const points = []
  for (let n = 0; n < 10; n++) {
    const long = n % 2 ? r * 0.45 : r
    points.push(x + Math.sin((n * Math.PI) / 5) * long, y - Math.cos((n * Math.PI) / 5) * long)
  }
  pen.use('ink').fill(points.map(Math.round))
}

export default {
  // Everything is crossed out but one.
  'sol-1': {
    tall: 82,
    art(pen, width, tall) {
      const at = (u, v) => [Math.round(u * (width - 1)), Math.round(v * (tall - 1))]
      pen.use('faint').box(1, 1, width - 3, tall - 3)
      for (const u of [0.33, 0.66]) pen.line(...at(u, 0.03), ...at(u, 0.96))
      pen.line(...at(0.01, 0.5), ...at(0.98, 0.5))
      const stars = [
        [0.12, 0.2],
        [0.42, 0.17],
        [0.84, 0.17],
        [0.26, 0.52],
        [0.12, 0.82],
        [0.47, 0.83],
        [0.86, 0.8],
      ]
      for (const place of stars) {
        const [x, y] = at(...place)
        shining(pen, x, y, 5)
        for (const n of [0, 1])
          pen
            .use('#e08a7c')
            .line(x - 9, y - 7 + n, x + 9, y + 7 + n)
            .line(x - 9, y + 7 + n, x + 9, y - 7 + n)
      }
      const [x, y] = at(0.64, 0.5)
      shining(pen, x, y, 7)
      pen.use('#ffcc87').ring(x, y, 12).ring(x, y, 13)
    },
  },
  // 22:51 to 23:57.
  'sol-2': {
    tall: 88,
    art(pen, width) {
      const [x, y] = [width >> 1, 44]
      pen.clock(x, y, 31, 10.85, 11.95).ring(x, y, 32)
      for (let n = 0; n < 12; n++) {
        const a = (n / 6) * Math.PI
        const u = Math.round(x + Math.sin(a) * 39)
        const v = Math.round(y - Math.cos(a) * 39)
        if (n % 3) pen.dot(u, v)
        else pen.words(String(n || 12), u + 1, v - 3, { align: 'center' })
      }
      pen.dot(x, y, 2)
    },
  },
  // The order of the twelve pieces in which every join fits, wooded ones by their trees.
  'sleeper-letter': {
    tall: 100,
    art(pen, width) {
      const wide = Math.floor((width - 2) / 12)
      const from = (width - wide * 12) >> 1
      const heights = [2, 1, 1, 2, 3, 3, 4, 4, 6, 6, 5, 5, 2]
      const wooded = [2, 3, 5, 7, 8, 9 + 2]
      const foot = 60
      const at = (n) => 52 - heights[n] * 5
      pen
        .ruler()
        .use('ink')
        .line(0, 3, width - 1, 3)
        .line(0, 4, width - 1, 4)
      for (let n = 0; n < 12; n++) {
        const u = from + n * wide
        pen.use(cream).fill([u, 9, u + wide, 9, u + wide, foot, u, foot])
        pen.use('#bccb9b').fill([u, at(n), u + wide, at(n + 1), u + wide, foot, u, foot])
        pen.use('ink').line(u + (wide >> 1), 5, u + (wide >> 1), 8)
        pen.use('#b79a7d').box(u, 9, wide, foot - 9)
      }
      pen.use('ink')
      for (let n = 0; n < 12; n++) {
        const u = from + n * wide
        for (const v of [0, 1]) pen.line(u, at(n) + v, u + wide, at(n + 1) + v)
      }
      for (const n of wooded) {
        const [u, v] = [from + n * wide, at(n)]
        pen
          .fill([u, v - 12, u + 4, v - 5, u - 3, v - 5])
          .fill([u, v - 8, u + 5, v - 1, u - 4, v - 1])
          .line(u, v - 2, u, v)
      }
      // The swing takes two.
      const m = from + 6 * wide
      pen
        .use('second')
        .line(m, foot, m - 11, 68)
        .line(m, foot, m + 11, 68)
      pen.line(m - 11, 68, m - 11, 90).line(m + 11, 68, m + 11, 90)
      pen.shape([m - 15, 90, m + 15, 90, m + 15, 93, m - 15, 93], 'second')
    },
  },
}
