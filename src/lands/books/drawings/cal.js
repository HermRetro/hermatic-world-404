// Cal's hand: everything along a ruler, two printer's inks on yellow card, signs as the Railway has them.
const card = '#ffe9ae'
const wash = '#dba552'
const green = '#4f9a68'

/** A line with an even row of sleepers under it. */
const rails = (pen, y, from, to) => {
  pen.use('ink').line(from, y, to, y)
  for (let x = from + 2; x <= to - 3; x += 7) pen.line(x, y + 2, x + 3, y + 2)
}

export default {
  1: {
    tall: 72,
    art(pen, width, tall) {
      pen.ruler()
      const foot = tall - 1
      const o = 17
      const c = width - 13
      pen.line(0, foot, width - 1, foot)
      // The Inspector on his stool, in glasses and a cap.
      pen.shape([o - 10, 55, o + 10, 55, o + 10, 58, o - 10, 58], card)
      pen.line(o - 8, 58, o - 10, foot).line(o + 8, 58, o + 10, foot)
      const body = [
        o - 11,
        20,
        o - 12,
        40,
        o - 8,
        52,
        o + 8,
        52,
        o + 12,
        40,
        o + 11,
        20,
        o + 6,
        17,
        o - 6,
        17,
      ]
      pen.shape(body, wash)
      pen.use('ink').fill([o - 12, 32, o - 7, 34, o - 7, 48, o - 10, 46])
      pen.fill([o + 13, 32, o + 8, 34, o + 8, 48, o + 11, 46])
      pen.line(o - 4, 52, o - 4, 55).line(o + 4, 52, o + 4, 55)
      for (const [u, v] of [
        [-3, 38],
        [3, 38],
        [0, 42],
        [-3, 46],
        [3, 46],
      ])
        pen.line(o + u - 1, v, o + u + 1, v)
      for (const side of [-5, 5])
        pen
          .use(card)
          .disk(o + side, 25, 5)
          .use('ink')
          .ring(o + side, 25, 5)
      pen.dot(o - 4, 25, 2).dot(o + 6, 25, 2)
      pen.use('second').fill([o - 1, 29, o + 2, 29, o + 1, 34, o, 34])
      pen.shape([o - 10, 16, o - 8, 8, o + 8, 8, o + 10, 16], 'second')
      pen.line(o - 9, 17, o + 15, 17).line(o - 9, 16, o + 14, 16)
      // The cord comes out of the ceiling.
      pen
        .use('ink')
        .line(width - 26, 0, width - 1, 0)
        .line(width - 26, 1, width - 1, 1)
      pen
        .use('second')
        .line(c, 2, c, 14)
        .line(c + 1, 2, c + 1, 14)
      pen.disk(c, 25, 8, 11).use('#efc668').disk(c, 25, 5, 8)
      // How far it is, and what it is measured with.
      const from = o + 18
      const to = c - 11
      pen.use('ink').dotted([from, 25, to, 25], 4).dotted([from, 26, to, 26], 4)
      pen.shape([from - 1, 32, to + 1, 32, to + 1, 43, from - 1, 43], card)
      for (let u = from + 3, n = 1; u < to; u += 4, n++) pen.line(u, 33, u, n % 5 ? 35 : 38)
    },
  },
  2: {
    tall: 68,
    art(pen, width) {
      const x = width >> 1
      pen.ruler()
      const [l, r, t, b] = [x - 48, x + 48, 21, 63]
      // One closed line round the whole train, with its sleepers outside.
      for (const e of [0, 3]) {
        pen
          .use('ink')
          .line(l + 14, t + e, r - 14, t + e)
          .line(l + 14, b - e, r - 14, b - e)
        pen.line(l + e, t + 14, l + e, b - 14).line(r - e, t + 14, r - e, b - 14)
        for (const [u, v, from] of [
          [l + 14, t + 14, 180],
          [r - 14, t + 14, 270],
          [r - 14, b - 14, 0],
          [l + 14, b - 14, 90],
        ])
          pen.arc(u, v, 14 - e, from, from + 90)
      }
      for (let u = l + 16; u < r - 14; u += 7) pen.line(u, t + 1, u, t + 2).line(u, b - 2, u, b - 1)
      for (let v = t + 16; v < b - 14; v += 6) pen.line(l + 1, v, l + 2, v).line(r - 2, v, r - 1, v)
      // The bench rides on it.
      const s = x + 8
      pen.shape([s - 20, 2, s + 20, 2, s + 20, 6, s - 20, 6], 'second')
      pen.shape([s - 23, 12, s + 23, 12, s + 23, 15, s - 23, 15], 'second')
      for (const side of [-17, 17]) {
        pen.line(s + side, 6, s + side, 12)
        for (const n of [0, 1]) pen.line(s + side + n, 15, s + side + n, t)
      }
      // The train: engine in front, a red lamp at the tail.
      for (const u of [x - 31, x - 10]) {
        pen.shape([u, 33, u + 18, 33, u + 18, 46, u, 46], card)
        pen.line(u - 1, 32, u + 19, 32)
        for (const n of [3, 8, 13]) pen.fill([u + n, 36, u + n + 3, 36, u + n + 3, 41, u + n, 41])
        pen.dot(u + 4, 48, 2).dot(u + 14, 48, 2)
      }
      const e = x + 12
      pen.fill([e, 31, e + 9, 31, e + 9, 37, e + 15, 37, e + 15, 32, e + 18, 32, e + 18, 37, e + 21, 37])
      pen
        .fill([e, 36, e + 21, 36, e + 21, 47, e, 47])
        .dot(e + 4, 48, 2)
        .dot(e + 11, 48, 2)
        .dot(e + 18, 48, 2)
      pen.use(card).fill([e + 2, 33, e + 7, 33, e + 7, 37, e + 2, 37])
      pen.use('second').dot(x - 34, 43, 2)
      pen.use('ink').line(x - 33, 51, x + 34, 51)
      // Where the country goes at the tail.
      pen.use('second')
      for (const n of [0, 1, 2]) {
        pen.line(l - 5 + n, 34, l - 5 + n, 48).arc(l + 14, b - 14, 19 - n, 180, 90, 17 - n)
        pen.line(l + 14, b + 1 + n, l + 22, b + 1 + n)
      }
      pen.fill([l + 22, b - 3, l + 31, b + 2, l + 22, b + 5])
    },
  },
  3: {
    tall: 68,
    art(pen, width, tall) {
      const x = width >> 1
      const foot = tall - 1
      pen.ruler()
      // Two boards of country. One ends low, the other begins high.
      pen.shape([0, 60, x - 40, 57, x - 24, 50, x - 9, 46, x - 9, foot, 0, foot], wash)
      const high = [x + 9, 22, x + 22, 24, x + 38, 33, width - 1, 38, width - 1, foot, x + 9, foot]
      pen.shape(high, wash)
      for (const [from, to, v] of [
        [3, x - 14, 63],
        [x + 14, width - 5, 63],
        [x + 14, width - 5, 48],
      ])
        pen.line(from, v, to, v)
      pen.line(x - 12, 48, x - 12, foot).line(x + 12, 24, x + 12, foot)
      // What a ruler and a red pencil make of it.
      pen.use('second')
      for (const n of [-1, 0, 1]) pen.line(x - 9, 45 + n, x + 9, 21 + n)
    },
  },
  4: {
    tall: 88,
    art(pen, width, tall) {
      const x = (width >> 1) - 20
      pen.ruler()
      const deck = 70
      rails(pen, tall - 4, 0, width - 1)
      // A platform hardly longer than its bench.
      pen.shape([x - 26, deck, x + 58, deck, x + 58, deck + 5, x - 26, deck + 5], card)
      pen.fill([x - 20, deck + 5, x + 53, deck + 5, x + 53, tall - 6, x - 20, tall - 6])
      pen.shape([x + 20, 59, x + 48, 59, x + 48, 62, x + 20, 62], 'second')
      pen.shape([x + 20, 53, x + 48, 53, x + 48, 56, x + 20, 56], 'second')
      for (const u of [x + 23, x + 45]) pen.line(u, 56, u, 59).line(u, 62, u, deck)
      // One flag. Light above, dark below, three teeth between.
      pen
        .line(x, 1, x, deck)
        .line(x + 1, 1, x + 1, deck)
        .line(x - 1, 2, x + 2, 2)
      const f = x + 3
      pen.shape([f, 5, f + 53, 5, f + 53, 39, f, 39], card)
      pen.fill([
        f,
        28,
        f + 9,
        15,
        f + 18,
        28,
        f + 27,
        15,
        f + 36,
        28,
        f + 45,
        15,
        f + 54,
        28,
        f + 54,
        39,
        f,
        39,
      ])
    },
  },
  5: {
    tall: 78,
    art(pen, width, tall) {
      const x = width >> 1
      const foot = tall - 1
      pen.ruler()
      const slab = (u, v) => {
        pen.shape([u, v, u + 30, v, u + 30, v + 8, u, v + 8], card)
        for (const n of [4, 9, 12, 20, 26])
          pen.line(u + n, v - 3, u + n, v).line(u + n + 1, v - 2, u + n + 1, v)
      }
      // The platform ends, an iron triangle on its last post.
      pen.shape([0, 26, x - 32, 26, x - 32, 40, x - 36, 48, x - 34, 60, x - 40, foot, 0, foot], wash)
      const p = x - 44
      pen
        .line(p, 3, p, 26)
        .line(p + 1, 3, p + 1, 26)
        .line(p, 3, p + 12, 3)
      pen.line(p + 11, 3, p + 11, 6)
      pen.use('second').path([p + 6, 15, p + 11, 6, p + 18, 18, p + 4, 18])
      pen.use().line(p + 14, 13, p + 22, 10)
      slab(x - 29, 26)
      slab(x + 20, 64)
      // Down by its own dots, and back by the same ones.
      const way = [x + 9, 29, x + 22, 31, x + 31, 37, x + 35, 46, x + 36, 53]
      for (const n of [0, 1])
        pen.use('second').dotted(
          way.map((v, i) => (i % 2 ? v : v + n)),
          5,
        )
      pen.fill([x + 4, 30, x + 10, 25, x + 10, 35]).fill([x + 31, 52, x + 42, 52, x + 36, 58])
    },
  },
  6: {
    tall: 76,
    art(pen, width) {
      const x = (width >> 1) - 50
      pen.ruler()
      const door = (n, u, y) => {
        pen.use('second').words(String(n), u + 6, y - 9, { align: 'center' })
        pen.shape([u, y, u + 11, y, u + 11, y + 20, u, y + 20], n % 2 ? wash : card)
        pen.dot(u + 9, y + 11).line(u + 3, y + 5, u + 8, y + 5)
      }
      for (let i = 0; i < 5; i++) door(3 + 2 * i, x + 6 + i * 19, 10)
      for (let i = 1; i < 5; i++) door(4 + 2 * i, x + 6 + i * 19, 51)
      // Two pavements and the wall at the end of the street.
      pen.line(x, 31, x + 100, 31).line(x, 32, x + 100, 32)
      pen.line(x, 72, x + 100, 72).line(x, 73, x + 100, 73)
      pen.fill([x - 3, 2, x + 1, 2, x + 1, 74, x - 3, 74])
    },
  },
  7: {
    tall: 79,
    art(pen, width, tall) {
      const x = (width >> 1) - 22
      const foot = tall - 1
      pen.ruler().line(0, foot, width - 1, foot)
      // A post with a button on its head, large enough to stand on.
      pen.shape([x - 3, 13, x + 3, 13, x + 3, foot, x - 3, foot], card)
      pen.shape([x - 15, 9, x + 15, 9, x + 15, 13, x - 15, 13], card)
      pen.shape([x - 11, 9, x - 11, 4, x - 8, 1, x + 8, 1, x + 11, 4, x + 11, 9], green)
      pen.shape([x - 11, 62, x + 11, 62, x + 11, 73, x - 11, 73], card)
      pen.use('second').words('TOP', x + 1, 64, { align: 'center' })
      // Halfway there is a shelf on the wall, and somebody has thought of coats.
      const s = x + 16
      pen.shape([s, 34, width - 1, 34, width - 1, 38, s, 38], wash)
      const gap = (width - 6 - s) / 6
      for (let n = 0; n < 6; n++) {
        const u = Math.round(s + 5 + n * gap)
        pen
          .line(u, 39, u, 45)
          .arc(u + 2, 45, 2, 180, 0)
          .line(u + 4, 43, u + 4, 45)
      }
      pen.line(width - 1, 4, width - 1, foot)
    },
  },
  8: {
    tall: 82,
    art(pen, width, tall) {
      const x = width >> 1
      pen.ruler()
      const [l, r] = [x - 52, x + 43]
      const floor = 66
      rails(pen, tall - 4, 0, width - 1)
      for (const u of [x - 30, x + 26])
        pen.use(card).disk(u, 71, 6).use('ink').ring(u, 71, 6).dot(u, 71, 2)
      // The car with its side taken off.
      pen.shape([l + 6, 2, r - 6, 2, r + 2, 9, l - 2, 9], 'second')
      pen.shape([l, 9, r, 9, r, floor, l, floor], card)
      pen.shape([l, floor, r + 3, floor, r + 3, floor + 3, l, floor + 3], 'second')
      pen.line(l + 2, 13, r - 2, 13)
      for (const u of [x - 38, x - 24, x + 18, x + 32]) pen.line(u, 13, u, 19).box(u - 2, 19, 4, 4)
      // One lamp in front.
      pen
        .fill([r, 46, r + 3, 46, r + 3, 56, r, 56])
        .use(card)
        .disk(r + 5, 50, 4, 6)
        .use('ink')
        .ring(r + 5, 50, 4, 6)
      // A gentleman in no hurry, going the same way.
      pen.fill([x - 6, 18, x + 6, 18, x + 6, 24, x + 9, 24, x + 9, 26, x - 9, 26, x - 9, 24, x - 6, 24])
      pen.shape([x - 5, 27, x + 5, 27, x + 7, 31, x + 5, 35, x - 4, 35], card)
      pen.dot(x + 3, 30)
      pen.use('ink').fill([x - 5, 36, x + 6, 36, x + 8, 50, x - 11, 50, x - 7, 42])
      for (const n of [0, 1, 2]) {
        pen.line(x + 3 + n, 49, x + 17 + n, 57).line(x + 17 + n, 57, x + 21 + n, 64)
        pen.line(x - 6 + n, 49, x - 13 + n, 57).line(x - 13 + n, 57, x - 23 + n, 62)
        pen.line(x + 5, 38 + n, x + 15, 45 + n).line(x - 6, 38 + n, x - 15, 44 + n)
      }
      pen
        .fill([x + 21, 63, x + 29, 63, x + 29, 66, x + 21, 66])
        .fill([x - 25, 60, x - 21, 63, x - 23, 66, x - 28, 62])
    },
  },
}
