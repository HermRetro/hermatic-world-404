import { cream, letter } from '../../kit/text/tints.js'

// A book on a string and whatever pen lay beside it. Everybody who signs it brings a hand of their own.
const blue = '#3b569c'
const red = '#b0443f'
const green = '#3f7454'
const black = '#3d3543'
const pencil = '#8b7f88'
const pale = '#c9a98c'

/** One pixel after another without a shake: only a ruler does that. */
const ruled = (pen, points) => pen.dotted(points, 1)

/** What is only meant: two pixels and a gap. */
const dashed = (pen, [x, y, X, Y]) =>
  pen.dotted([x, y, X, Y], 4).dotted([x + Math.sign(X - x), y + Math.sign(Y - y), X, Y], 4)

const heads = {
  bald: () => {},
  hat(pen, x, y, r) {
    pen.fill([x - r + 2, y - r - 4, x + r - 1, y - r - 4, x + r - 1, y - r + 1, x - r + 2, y - r + 1])
    pen.line(x - r - 1, y - r + 1, x + r + 1, y - r + 1)
  },
  fringe: (pen, x, y, r) =>
    pen.fill([
      x - r,
      y,
      x - r,
      y - r,
      x,
      y - r - 2,
      x + r,
      y - r,
      x + r + 1,
      y,
      x + r - 2,
      y - 3,
      x - r + 3,
      y - 3,
    ]),
  bun: (pen, x, y, r) => pen.dot(x, y - r - 2, 2).arc(x, y, r - 1, 200, 340),
  cap(pen, x, y, r) {
    pen.fill([x - r, y - 2, x - r + 2, y - r - 1, x + r - 2, y - r - 1, x + r, y - 2])
    pen.line(x + r, y - 2, x + r + 3, y - 2)
  },
  spikes(pen, x, y, r) {
    for (const u of [-3, 0, 3]) pen.line(x + u, y - r, x + u * 1.6, y - r - 3)
  },
}

function face(pen, x, y, kind, r = 6) {
  pen.ring(x, y, r)
  heads[kind](pen, x, y, r)
  return pen
    .dot(x - 2, y)
    .dot(x + 2, y)
    .line(x - 1, y + 3, x + 1, y + 3)
}

/** What somebody has added to the leaf of the hill who has been over it to the end: where two round ears lay. */
export const listened = (leaf) => ({
  ...leaf,
  tall: leaf.tall + 14,
  art(pen, width) {
    leaf.art(pen, width)
    const x = (width >> 1) - 30
    for (const side of [-9, 9])
      pen
        .use(black)
        .ring(x + side, leaf.tall + 5, 6)
        .use(pencil)
        .ring(x + side, leaf.tall + 5, 3)
    pen.use(black).arc(x, leaf.tall + 1, 9, 215, 325, 6)
  },
})

export default {
  // Black, by somebody who sat down to think.
  1: {
    tall: 66,
    art(pen, width) {
      const mid = width >> 1
      pen.use(black)
      pen.line(mid - 48, 2, mid + 48, 2).line(mid - 48, 7, mid + 48, 7)
      for (const side of [-1, 1]) {
        const x = mid + side * 34
        pen.line(x - 2, 8, x - 2, 45).line(x + 2, 8, x + 2, 45)
      }
      pen.line(mid - 40, 32, mid + 40, 32).line(mid - 40, 35, mid + 40, 35)
      pen.line(mid - 40, 32, mid - 40, 35).line(mid + 40, 32, mid + 40, 35)
      // The hat of the fifth.
      pen.fill([mid - 9, 29, mid - 8, 19, mid - 5, 17, mid + 5, 17, mid + 8, 19, mid + 9, 29])
      pen.fill([mid - 18, 28, mid + 18, 28, mid + 14, 31, mid - 14, 31])
      pen.use(red).line(mid - 8, 26, mid + 8, 26)
      // The water shows the stilts, and under the hat nothing but rings.
      pen.use(pencil)
      for (const side of [-1, 1])
        for (const y of [50, 55, 60]) pen.line(mid + side * 34 - 2, y, mid + side * 34 + 2, y)
      pen.use(blue)
      for (const [y, wide] of [
        [50, 24],
        [59, 15],
      ])
        pen.arc(mid, y, wide, 15, 165, 4).arc(mid, y, wide, 200, 340, 3)
    },
  },
  // Measured, by somebody who had a ruler with him on a day out.
  2: {
    tall: 46,
    art(pen, width) {
      const mid = width >> 1
      pen.use(black)
      ruled(pen, [mid - 52, 25, mid + 52, 25])
      ruled(pen, [mid - 52, 41, mid + 52, 41])
      for (const side of [-1, 1]) ruled(pen, [mid + side * 52, 25, mid + side * 52, 41])
      for (let n = -9; n < 10; n++) ruled(pen, [mid + n * 5, 26, mid + n * 5, n % 4 ? 28 : 32])
      pen.use(blue)
      for (let n = -2; n < 3; n++) {
        const x = mid + n * 20
        pen.line(x - 3, 13, x + 3, 19).line(x + 3, 13, x - 3, 19)
      }
    },
  },
  // Exact, in black: somebody wrote down where the lamps stood.
  3: {
    tall: 46,
    art(pen, width) {
      const large = Math.min(1, (width - 14) / 128)
      const left = Math.round((width - 116 * large) / 2)
      pen.use(black)
      for (const [n, [far, y]] of [
        [0, 30],
        [28, 20],
        [68, 38],
        [116, 6],
      ].entries()) {
        const x = left + Math.round(far * large)
        if (n === 2) pen.ring(x, y, 4)
        else
          pen.fill([
            x - 1,
            y - 4,
            x + 2,
            y - 4,
            x + 5,
            y - 1,
            x + 5,
            y + 2,
            x + 2,
            y + 5,
            x - 1,
            y + 5,
            x - 4,
            y + 2,
            x - 4,
            y - 1,
          ])
      }
    },
  },
  // One hand drew the hands, a late one the smile.
  4: {
    tall: 72,
    art(pen, width) {
      const [x, y] = [width >> 1, 35]
      pen.use(blue).ring(x, y, 34)
      for (let hour = 0; hour < 12; hour++) {
        const [u, v] = [Math.sin((hour * Math.PI) / 6), -Math.cos((hour * Math.PI) / 6)]
        const from = hour % 3 ? 30 : 27
        pen.line(
          Math.round(x + u * from),
          Math.round(y + v * from),
          Math.round(x + u * 32),
          Math.round(y + v * 32),
        )
      }
      for (const v of [0, 1]) {
        pen.line(x, y - 2 + v, x - 15, y - 11 + v)
        pen.line(x, y - 2 + v, x + 21, y - 14 + v)
      }
      pen.dot(x, y - 1, 2)
      pen.use(pencil)
      for (const v of [0, 1]) pen.arc(x, y + 7 + v, 19, 12, 168, 14)
      for (const side of [-1, 1]) pen.line(x + side * 21, y + 8, x + side * 16, y + 11)
    },
  },
  5: {
    tall: 62,
    art(pen, width) {
      const mid = width >> 1
      const x = mid - 18
      pen.use(black).line(mid - 50, 58, mid + 50, 58)
      pen.path([x - 23, 57, x - 21, 51, x + 21, 51, x + 23, 57])
      // The chair somebody brought.
      pen.use(blue)
      for (const u of [0, 1]) {
        pen.line(x - 10 + u, 14, x - 10 + u, 49).line(x + 9 + u, 32, x + 9 + u, 49)
        pen.line(x - 10, 31 + u, x + 10, 31 + u)
      }
      pen.line(x - 5, 33, x - 5, 45).line(x + 5, 33, x + 5, 45)
      pen.line(x - 10, 42, x + 10, 42).use(black)
      pen.dotted([x - 17, 7, x + 17, 7, x + 17, 50, x - 17, 50, x - 17, 7], 3)
      const at = mid + 32
      pen.line(at - 11, 57, at + 9, 53).line(at - 9, 53, at + 11, 57)
      pen
        .use(red)
        .fill([
          at - 7,
          51,
          at - 9,
          44,
          at - 4,
          38,
          at - 3,
          42,
          at + 1,
          30,
          at + 5,
          41,
          at + 8,
          39,
          at + 9,
          46,
          at + 6,
          51,
        ])
      pen.use('#e8a355').fill([at - 3, 51, at - 3, 47, at + 1, 41, at + 4, 47, at + 3, 51])
    },
  },
  6: {
    tall: 62,
    art(pen, width) {
      const mid = width >> 1
      const slope = (u) => Math.round(35 + u * 0.25)
      pen.use(green).line(mid - 52, slope(-52), mid + 52, slope(52))
      for (const u of [-49, 6, 44])
        pen
          .line(mid + u, slope(u) - 1, mid + u - 1, slope(u) - 4)
          .line(mid + u + 2, slope(u), mid + u + 3, slope(u) - 3)
      // It leans into the hill and has one leg in the air.
      const lift = (u, v) => [mid - 27 + u, slope(-27) + v + Math.round(u * 0.25)]
      const board = (u, v, U, V) =>
        pen.fill([...lift(u, v), ...lift(U, v), ...lift(U, V), ...lift(u, V)])
      pen.use(black)
      board(-15, -22, 17, -18)
      board(-15, -16, 17, -12)
      board(-18, -11, 19, -7)
      for (const u of [-12, 13]) pen.line(...lift(u, -22), ...lift(u, -9))
      pen.line(...lift(14, -7), ...lift(16, 0)).line(...lift(8, -7), ...lift(7, 0))
      pen
        .line(...lift(-9, -7), ...lift(-7, 0))
        .line(...lift(-15, -7), ...lift(-21, -4))
        .line(...lift(-21, -4), ...lift(-21, -1))
      pen.use(red)
      for (const [n, u] of [3, 17, 31, 45].entries()) {
        const [x, y] = [mid + u, slope(u) + 8 + (n % 2) * 3]
        pen.fill([x - 2, y, x, y - 2, x + 1, y - 2, x + 3, y, x + 3, y + 2, x - 2, y + 2])
        for (const [a, c] of [
          [-4, -2],
          [-1, -5],
          [2, -5],
          [5, -2],
        ])
          pen.line(x + a, y + c, x + a, y + c + 1)
      }
    },
  },
  // Four sheets of tracing paper, four pens, and on each no more than its share.
  7: {
    tall: 76,
    art(pen, width) {
      const [x, y] = [width >> 1, 38]
      const pens = [blue, red, green, black]
      for (const [n, [u, v]] of [
        [-32, -36],
        [-20, -32],
        [-36, -24],
        [-24, -20],
      ].entries()) {
        pen.use(pens[n])
        ruled(pen, [
          x + u,
          y + v,
          x + u + 55,
          y + v,
          x + u + 55,
          y + v + 55,
          x + u,
          y + v + 55,
          x + u,
          y + v,
        ])
      }
      const shares = ['..13..', '..42..', '241324', '313142', '..24..', '..31..']
      for (const [row, share] of shares.entries())
        for (const [n, one] of [...share].entries()) {
          if (one === '.') continue
          const [u, v] = [x - 18 + n * 6, y - 18 + row * 6]
          pen.use(pens[Number(one) - 1]).fill([u, v, u + 5, v, u + 5, v + 5, u, v + 5])
        }
    },
  },
  8: {
    tall: 57,
    art(pen, width) {
      const mid = width >> 1
      pen.use(black).line(mid - 52, 54, mid + 52, 54)
      const edge = mid - 10
      pen
        .line(edge, 31, mid + 48, 31)
        .line(edge, 34, mid + 48, 34)
        .line(edge, 31, edge, 34)
        .line(mid + 48, 31, mid + 48, 34)
      for (const x of [edge + 5, mid + 43]) pen.line(x, 35, x, 53).line(x + 2, 35, x + 2, 53)
      // The kettle, its spout towards the chair.
      const x = mid + 6
      pen.use(red).fill([x - 7, 30, x - 8, 24, x - 5, 18, x + 5, 18, x + 8, 24, x + 7, 30])
      pen
        .line(x - 8, 25, x - 13, 20)
        .line(x - 8, 26, x - 13, 21)
        .dot(x, 16)
        .arc(x, 17, 7, 185, 355, 7)
      pen.use(pencil).curve([x - 13, 17, x - 16, 13, x - 12, 9, x - 15, 5, x - 12, 1])
      pen.use(blue)
      const chair = mid - 40
      dashed(pen, [chair, 12, chair, 53])
      dashed(pen, [chair + 4, 12, chair + 4, 34])
      dashed(pen, [chair, 12, chair + 4, 12])
      dashed(pen, [chair + 4, 34, chair + 21, 34])
      dashed(pen, [chair + 4, 38, chair + 21, 38])
      dashed(pen, [chair + 21, 34, chair + 21, 53])
    },
  },
  // The Wards by one of the Wards.
  9: {
    tall: 76,
    art(pen, width) {
      const mid = width >> 1
      const [from, to] = [mid - 50, mid + 46]
      const people = [
        ['hat', black],
        ['bun', red],
        ['spikes', blue],
        ['cap', green],
        ['fringe', blue],
        ['bald', black],
        ['fringe', red],
        ['hat', green],
      ]
      pen.use(black)
      ruled(pen, [from, 2, to, 2, to, 72, from, 72, from, 2])
      for (const [n, [kind, tone]] of people.entries()) {
        const row = n >> 2
        const x = from + 13 + (n % 4) * 19 + row * 2
        const y = row ? 52 : 21
        pen.use(tone)
        face(pen, x, y, kind)
        pen.curve([
          x - 8,
          y + 18,
          x - 7,
          y + 11,
          x - 3,
          y + 7,
          x + 3,
          y + 7,
          x + 7,
          y + 11,
          x + 8,
          y + 18,
        ])
      }
      // Gerald.
      const [x, y] = [to - 12, 33]
      const round = [-9, -6, 0, -11, 9, -6, 10, 5, 4, 10, -4, 10, -10, 5]
      pen.use(letter).fill(round.map((v, n) => (n % 2 ? y : x) + v))
      pen
        .use(blue)
        .ring(x, y, 10)
        .dot(x - 4, y - 5)
        .dot(x + 3, y - 5)
      pen.fill([x - 8, y - 1, x + 8, y - 1, x + 5, y + 5, x + 2, y + 7, x - 2, y + 7, x - 5, y + 5])
      pen.fill([x + 3, y + 11, x + 9, y + 7, to, y + 10, to, y + 36, x + 6, y + 24])
      pen.use(letter).fill([x - 6, y, x + 7, y, x + 6, y + 2, x - 5, y + 2])
    },
  },
  10: {
    tall: 96,
    art(pen, width) {
      const y = 48
      const x = width - 44
      pen.use(black)
      ruled(pen, [6, y, x, y])
      // Its nib still touches the end of the line.
      pen.fill([x, y, x + 8, y - 4, x + 10, y + 2, x + 8, y + 3])
      pen
        .use(cream)
        .fill([x + 9, y - 5, x + 25, y - 9, x + 26, y, x + 11, y + 3])
        .use(black)
      ruled(pen, [x + 9, y - 5, x + 25, y - 9])
      ruled(pen, [x + 11, y + 3, x + 26, y])
      pen.fill([x + 24, y - 10, x + 39, y - 13, x + 41, y - 11, x + 41, y - 6, x + 26, y + 1])
      pen.use(pale).hatch(x + 12, y + 5, 28, 2, 3)
    },
  },
}
