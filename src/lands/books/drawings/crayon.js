// Luz at seven: one fat orange crayon, a few others when she could find them, and everything on the ground.
const blue = '#3d7f92'
const brown = '#8f5f43'
const yellow = '#e8a83a'
const green = '#6f9a58'
const paper = '#fffbea'

const ground = (pen, y, from, to) => pen.use(green).line(from, y, to, y)

/** Rubbed over until nearly nothing of the paper shows. */
const scribble = (pen, x, y, w, h, gap = 3) => {
  const points = []
  for (let i = 0; i <= w; i += gap) {
    const down = [x + i, y, x + i, y + h]
    const up = [x + i, y + h, x + i, y]
    points.push(...((i / gap) % 2 ? up : down))
  }
  return pen.path(points)
}

/** Two eyes and a smile, `wide` apart. */
const smile = (pen, x, y, wide = 3) => {
  for (const u of [x - wide - 1, x + wide]) pen.fill([u, y - 1, u + 2, y - 1, u + 2, y + 1, u, y + 1])
  return pen.path([x - wide, y + 4, x - wide + 1, y + 5, x + wide - 1, y + 5, x + wide, y + 4])
}

/** Herself, `x`, `y` are her feet. Mostly head. */
const me = (pen, x, y, lift = 2, look = 0) => {
  pen.use(paper).disk(x, y - 23, 9, 8)
  pen.use().ring(x, y - 23, 9, 8)
  pen.fill([x - 7, y - 29, x + 8, y - 29, x + 9, y - 26, x - 8, y - 26])
  pen.disk(x - 12, y - 24, 2, 4).disk(x + 13, y - 24, 2, 4)
  pen.use('#4b3a63')
  smile(pen, x + look, y - 22)
  pen.use(blue).fill([x + 1, y - 14, x + 8, y - 4, x - 6, y - 4])
  pen
    .use()
    .line(x - 3, y - 4, x - 3, y - 1)
    .line(x + 3, y - 4, x + 3, y - 1)
  return pen.line(x - 3, y - 11, x - 11, y - 11 - lift).line(x + 4, y - 11, x + 12, y - 11 - lift)
}

const bench = (pen, x, y) =>
  // Its back is on the right, so whoever sits there looks to the left.
  pen
    .use(brown)
    .line(x - 8, y - 7, x + 7, y - 7)
    .line(x + 7, y - 7, x + 7, y - 15)
    .line(x - 6, y - 6, x - 6, y - 1)
    .line(x + 5, y - 6, x + 5, y - 1)

const sun = (pen, x, y, r) => {
  pen.use(yellow).disk(x, y, r)
  for (const a of [150, 195, 240, 285, 330]) {
    const [u, v] = [Math.cos((a / 180) * Math.PI), Math.sin((a / 180) * Math.PI)]
    const [near, far] = [r + 3, r + 6]
    pen.line(
      x + Math.round(u * near),
      y + Math.round(v * near),
      x + Math.round(u * far),
      y + Math.round(v * far),
    )
  }
  return pen
}

export default {
  1: {
    tall: 80,
    art(pen, width) {
      const m = width >> 1
      const [x, y] = [m + 15, 29]
      // The whole hill is one eye.
      pen.use().curve([x - 37, y + 2, x - 20, y - 16, x, y - 21, x + 20, y - 16, x + 35, y + 2])
      pen.curve([x - 37, y + 2, x - 20, y + 15, x, y + 19, x + 20, y + 15, x + 35, y + 2])
      pen.use(yellow).disk(x - 5, y - 1, 15)
      pen.use().ring(x - 5, y - 1, 15)
      pen.use('#4b3a63').disk(x - 7, y, 7)
      pen.use(paper).fill([x - 11, y - 5, x - 7, y - 5, x - 7, y - 1, x - 11, y - 1])
      pen.use()
      for (const [u, v, U, V] of [
        [-22, -18, -27, -25],
        [-8, -23, -9, -28],
        [8, -23, 10, -28],
        [23, -18, 28, -24],
      ])
        pen.line(x + u, y + v, x + U, y + V)
      // Three waves, all alike. She stands on the first.
      const wave = 34
      const from = m - 52
      pen.use(blue)
      for (let n = 0; n < 3; n++) pen.arc(from + 17 + n * wave, 76, 17, 180, 360, 9)
      me(pen, from + 17, 65, 2, 3)
    },
  },
  2: {
    tall: 71,
    art(pen, width) {
      const m = width >> 1
      const [x, foot] = [m - 30, 67]
      pen
        .use()
        .line(x, foot, x, 4)
        .line(x + 1, foot, x + 1, 4)
      // The knots sit where they do on the ladder: 4, 8, 3, 9, 6, 5 and 7 apart.
      let up = 0
      for (const long of [4, 8, 3, 9, 6, 5, 7]) {
        up += long * 1.5
        const y = foot - Math.round(up)
        pen.use('#b5404a').disk(x + 1, y, 4, 1)
      }
      const [left, right] = [m - 6, m + 46]
      // The ground goes straight up, straight along and straight down again.
      const hill = [left, 67, left, 8, right, 8, right, 67]
      pen.use(green).path([m - 50, 68, ...hill, m + 51, 68])
      for (let u = left + 3; u < right; u += 8) pen.line(u, 7, u + 1, 4)
    },
  },
  3: {
    tall: 70,
    art(pen, width) {
      const x = (width >> 1) - 36
      const [y, w, h] = [3, 18, 14]
      pen.use().box(x, y, 4 * w, 4 * h)
      for (const n of [1, 2, 3]) {
        pen.line(x + n * w, y, x + n * w, y + 4 * h)
        pen.line(x, y + n * h, x + 4 * w, y + n * h)
      }
      // Two up and two across from the bottom left. Her door folds back over the next one.
      for (let j = 0; j < 4; j++)
        for (let i = 0; i < 4; i++) {
          if (j === 1 && i >= 2) continue
          const [u, v] = [x + i * w + 12, y + j * h + 6]
          pen.use(blue).fill([u, v, u + 3, v, u + 3, v + 2, u, v + 2])
        }
      const [u, v] = [x + 2 * w, y + h]
      pen.use(yellow).fill([u + 1, v + 1, u + w, v + 1, u + w, v + h, u + 1, v + h])
      pen.use().path([u + w, v, u + 32, v - 3, u + 32, v + h + 3, u + w, v + h])
      pen.use(blue).fill([u + 27, v + 6, u + 30, v + 6, u + 30, v + 8, u + 27, v + 8])
      pen.use('#4b3a63')
      smile(pen, u + 9, v + 5, 4)
      for (const foot of [x + 8, x + 64]) {
        pen.use().line(foot, y + 4 * h, foot, 65)
        pen.line(foot, 65, foot - 5, 65)
      }
      ground(pen, 67, x - 14, x + 87)
    },
  },
  4: {
    tall: 62,
    art(pen, width) {
      const m = width >> 1
      const x = m - 36
      pen.use(brown).box(x, 10, 36, 36)
      scribble(pen, x + 3, 12, 31, 32)
      // It looks after her.
      pen.use(paper)
      for (const u of [x + 19, x + 28]) pen.fill([u, 20, u + 5, 20, u + 5, 25, u, 25])
      pen.use('#4b3a63')
      for (const u of [x + 22, x + 31]) pen.fill([u, 22, u + 2, 22, u + 2, 24, u, 24])
      pen.use(brown)
      pen.line(x + 9, 47, x + 9, 56).line(x + 27, 47, x + 27, 56)
      pen.line(x + 9, 56, x + 13, 56).line(x + 27, 56, x + 31, 56)
      pen.use().disk(m + 37, 56, 2)
      ground(pen, 60, m - 50, m + 51)
    },
  },
  5: {
    tall: 82,
    art(pen, width) {
      const m = width >> 1
      const [w, h] = [18, 9]
      const [top, foot] = [24, 78]
      // Bricks on both sides, and between them a place for just one.
      for (let row = 0; row < 6; row++) {
        const y = top + row * h
        for (const way of [-1, 1]) {
          const near = m + way * (w / 2 + 1)
          const far = m + way * Math.min(m - 2, 60)
          pen
            .use(blue)
            .line(near, y, far, y)
            .line(near, y, near, y + h)
          for (let u = near + way * (row % 2 ? w : w / 2); (far - u) * way > 3; u += way * w)
            pen.line(u, y, u, y + h)
        }
      }
      // A shoe with a lace and a heel.
      pen.use(brown)
      pen.fill([m - 6, 64, m + 1, 64, m + 1, 69, m + 7, 72, m + 7, 76, m - 6, 76])
      pen
        .use()
        .line(m - 6, 76, m + 6, 76)
        .line(m - 1, 67, m + 2, 67)
      pen.fill([m - 1, 3, m + 2, 3, m + 2, 48, m - 1, 48])
      pen.fill([m - 6, 47, m + 7, 47, m + 1, 57, m, 57])
      ground(pen, foot + 1, m - Math.min(m - 2, 60), m + Math.min(m - 2, 60))
    },
  },
  6: {
    tall: 66,
    art(pen, width) {
      const m = width >> 1
      const floor = 62
      const belly = floor - 16
      // The top of the book is as high as his belly.
      const x = m - 32
      const red = '#b5404a'
      pen.use(paper).fill([x - 12, belly + 3, x + 14, belly + 3, x + 14, floor - 4, x - 12, floor - 4])
      pen.use(blue).dotted([x - 8, belly + 6, x + 14, belly + 6], 2)
      pen.dotted([x - 8, belly + 9, x + 14, belly + 9], 2)
      // Two boards and a round back, and the pages are a little shorter.
      pen.use(red).fill([x - 14, belly, x + 18, belly, x + 18, belly + 3, x - 14, belly + 3])
      pen.fill([x - 14, floor - 4, x + 18, floor - 4, x + 18, floor, x - 14, floor])
      pen.fill([x - 14, belly, x - 17, belly + 4, x - 17, floor - 4, x - 14, floor, x - 10, floor])
      pen.fill([x - 14, belly, x - 10, belly, x - 10, floor, x - 14, floor])
      me(pen, x, belly, 4, 2)
      // The dog, in one line and very pleased.
      const u = m + 2
      pen.use().path([u, belly, u, belly - 14, u + 28, belly - 14, u + 28, belly - 25])
      pen.path([u + 28, belly - 25, u + 33, belly - 29, u + 35, belly - 25, u + 41, belly - 25])
      pen.path([u + 41, belly - 25, u + 48, belly - 20, u + 48, belly - 14, u + 38, belly - 13])
      pen.path([u + 38, belly - 13, u + 37, belly, u, belly])
      pen.path([u, belly - 13, u - 5, belly - 18, u - 5, belly - 23])
      pen.fill([u + 39, belly - 22, u + 41, belly - 22, u + 41, belly - 20, u + 39, belly - 20])
      pen.use(blue)
      for (const at of [3, 10, 26, 33]) pen.line(u + at, belly + 2, u + at, floor - 2)
      ground(pen, floor + 1, m - 51, m + 51)
    },
  },
  7: {
    tall: 94,
    art(pen, width) {
      const m = width >> 1
      const foot = 49
      pen.use(green).curve([m - 51, foot, m - 28, foot - 2, m - 14, foot - 14, m + 8, foot - 18])
      pen.curve([m + 8, foot - 18, m + 26, foot - 14, m + 36, foot - 2, m + 51, foot])
      sun(pen, m - 42, foot - 9, 6)
      // The arrow, the bench with its cup, the lamp, and the gate wide open.
      pen.use(brown).line(m - 21, foot - 8, m - 21, foot - 24)
      pen.use().line(m - 15, foot - 23, m - 25, foot - 23)
      pen.fill([m - 31, foot - 22, m - 24, foot - 27, m - 24, foot - 17])
      bench(pen, m + 2, foot - 18)
      pen.use(blue).fill([m - 6, foot - 31, m, foot - 31, m, foot - 24, m - 6, foot - 24])
      pen.use(brown).line(m + 20, foot - 16, m + 20, foot - 38)
      pen.use(yellow).disk(m + 20, foot - 42, 5)
      pen.use().ring(m + 20, foot - 42, 5)
      pen.use(brown).line(m + 38, foot - 2, m + 38, foot - 14)
      pen.path([m + 39, foot - 13, m + 50, foot - 18, m + 50, foot - 6, m + 39, foot - 3])

      // The snail has all of it too.
      const [x, y] = [m + 7, 91]
      pen.use(blue).path([m + 40, y, m - 34, y])
      pen.curve([m - 34, y, m - 40, y - 7, m - 36, y - 15, m - 29, y - 14, m - 24, y - 6])
      pen.line(m - 37, y - 16, m - 42, y - 25).line(m - 32, y - 16, m - 30, y - 26)
      pen.dot(m - 42, y - 26, 2).dot(m - 30, y - 27, 2)
      pen.use().arc(x, y - 2, 30, 180, 360, 34)
      pen.curve([x + 29, y - 6, x + 20, y - 2, x, y - 3, x - 28, y - 4])
      pen.glue(x, y, (b) => {
        // Much too small for a crayon. She sharpened it.
        for (let i = -21; i <= 21; i++) b.d(green, i, -9 - Math.round(7 * Math.cos(i / 14) ** 2))
        b.disk(yellow, -18, -16, 2)
        b.d(brown, -4, -20, 8, 1)
        b.d(brown, 4, -24, 1, 7)
        b.d(brown, -3, -19, 1, 3)
        b.d(brown, 11, -26, 1, 12)
        b.disk(yellow, 11, -28, 2)
      })
    },
  },
  8: {
    tall: 74,
    art(pen, width) {
      const m = width >> 1
      const x = m - 49
      // The window, and the day outside.
      pen.use('#bfe0e4').fill([x, 3, x + 80, 3, x + 80, 68, x, 68])
      pen
        .use(blue)
        .box(x, 2, 80, 66)
        .line(x + 40, 2, x + 40, 68)
        .line(x, 35, x + 80, 35)
      pen.line(x - 3, 71, x + 84, 71)
      // The sheet, held flat against it.
      const [u, v] = [x + 11, 9]
      pen.use(paper).fill([u, v, u + 74, v, u + 74, v + 52, u, v + 52])
      pen
        .use('#d5e8e6')
        .line(x + 40, v, x + 40, v + 52)
        .line(u, 35, x + 80, 35)
      pen.line(x + 80, v, x + 80, v + 52)
      pen.use().box(u, v, 74, 52)
      // The stair was drawn on the other side.
      const stair = [u + 6, v + 13]
      for (let n = 0; n < 5; n++) {
        const [a, c] = stair.slice(-2)
        stair.push(a + 9, c, a + 9, c + 7)
      }
      pen
        .use('#eb9468')
        .path(stair)
        .line(u + 6, v + 13, u + 6, v + 47)
      pen.line(u + 6, v + 47, u + 51, v + 47)
      // The fish was stuck on this one.
      const [f, g] = [u + 53, v + 13]
      pen.use(blue).disk(f, g, 8, 5)
      pen.fill([f + 6, g, f + 13, g - 6, f + 13, g + 6])
      pen.use(paper).fill([f - 5, g - 2, f - 3, g - 2, f - 3, g, f - 5, g])
      pen
        .use('#b5404a')
        .line(f - 11, g - 9, f + 14, g + 9)
        .line(f - 11, g + 9, f + 14, g - 9)
      // Four fingers and a sleeve.
      const [a, c] = [u + 66, v + 28]
      pen.use('#fbdc9a').fill([a - 6, c, a + 13, c, a + 13, c + 18, a - 6, c + 18])
      pen.use()
      for (const n of [0, 5, 10, 15]) pen.box(a - 7 + (n % 3), c + n, 12, 5)
      pen.use(blue).fill([a + 11, c - 1, a + 22, c - 3, a + 22, c + 24, a + 11, c + 22])
    },
  },
}
