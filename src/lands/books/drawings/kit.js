// Kit's pencil: quick, smudged, and never far from a price.
const blue = '#4c6a92'
// What the pencil leaves when it is held flat.
const grey = '#b9906c'
const pale = '#f0d8a8'

/** A list of points round a zero, turned by `turn` degrees, made larger and moved. */
function placed(points, x, y, turn = 0, large = 1) {
  const [c, s] = [Math.cos((turn * Math.PI) / 180), Math.sin((turn * Math.PI) / 180)]
  return points.flatMap((_, n) => {
    if (n % 2) return []
    const [u, v] = [points[n] * large, points[n + 1] * large]
    return [Math.round(x + u * c - v * s), Math.round(y + u * s + v * c)]
  })
}

// An open claw that begins at its wrist and points right.
const claw = [0, -1, 3, -5, 8, -6, 12, -4, 7, -1, 12, 2, 8, 5, 3, 4, 0, 2]
const pinch = (pen, x, y, turn, large) => pen.fill(placed(claw, x, y, turn, large))

/** A fish that looks to the left, its nose at `x`, `y`. */
function fish(pen, x, y, large) {
  const at = (u, v) => [Math.round(x + u * large), Math.round(y + v * large)]
  pen.curve([...at(0, 0), ...at(3, -3), ...at(7, -3), ...at(11, 0), ...at(14, -3)])
  pen.curve([...at(0, 0), ...at(3, 3), ...at(7, 3), ...at(11, 0), ...at(14, 3)])
  return pen.line(...at(14, -3), ...at(14, 3)).dot(...at(3, -1))
}

/** A ticket with words on it, on a string from `X`, `Y`. */
function ticket(pen, text, x, y, wide, [X, Y] = [x, y]) {
  if (Y !== y) pen.line(X, Y, x, y)
  return pen.box(x - (wide >> 1), y, wide, 10).words(text, x, y + 3, { align: 'center' })
}

const smudge = (pen, x, y, w, h) => pen.use('faint').hatch(x, y, w, h, 3).use()

export default {
  1: {
    tall: 62,
    art(pen, width) {
      const mid = width >> 1
      const [left, right] = [mid - Math.min(38, mid - 21), mid + Math.min(38, mid - 21)]
      smudge(pen, left - 14, 56, 30, 4)
      smudge(pen, right - 14, 56, 30, 4)
      pen
        .use(blue)
        .fill([left - 17, 28, left + 17, 28, left + 12, 47, left - 12, 47])
        .use()
      for (const x of [left, right]) {
        pen.path([x - 20, 23, x + 20, 23]).curve([x - 19, 24, x - 17, 38, x - 12, 48, x, 49, x + 12, 48])
        pen.curve([x + 12, 48, x + 17, 38, x + 19, 24])
        for (const side of [-1, 1]) pen.path([x + side * 10, 49, x + side * 12, 55, x + side * 9, 55])
      }
      pen.line(0, 56, width - 1, 56)
      // The pipe with its tap, and the one ticket for both.
      pen.line(left + 17, 39, right - 17, 39).line(left + 17, 42, right - 17, 42)
      pen.line(mid, 34, mid, 38).line(mid - 4, 33, mid + 4, 33)
      ticket(pen, '1 BATH', mid, 46, 27, [mid, 42])
      // He sits on the bottom and looks over the edge.
      const back = [-12, 47, -15, 38, -13, 27, -10, 21, 0, 18, 10, 21, 13, 27, 15, 38, 12, 47]
      const toad = back.map((v, n) => (n % 2 ? v : right + v))
      pen.use(grey).fill(toad).use().curve(toad)
      for (const side of [-1, 1]) {
        const x = right + side * 8
        pen
          .use(pale)
          .dot(x, 17, 4)
          .use()
          .ring(x, 17, 4)
          .dot(x - 1, 18, 2)
        pen.curve([right + side * 13, 46, right + side * 7, 45, right + side * 5, 40])
      }
      pen.arc(right, 33, 11, 190, 350, 5)
    },
  },
  2: {
    tall: 79,
    art(pen, width) {
      const mid = width >> 1
      pen
        .use(blue)
        .water(mid - 48, 5, 96)
        .use()
      // The bowl, foot up.
      pen.path([mid - 7, 19, mid - 6, 16, mid + 6, 16, mid + 7, 19])
      pen.curve([
        mid - 26,
        41,
        mid - 23,
        29,
        mid - 14,
        21,
        mid,
        19,
        mid + 14,
        21,
        mid + 23,
        29,
        mid + 26,
        41,
      ])
      pen.line(mid - 27, 41, mid + 27, 41)
      pen
        .use(blue)
        .fill([mid - 24, 32, mid + 24, 32, mid + 25, 37, mid - 25, 37])
        .use()
      for (const side of [-1, 1]) {
        pen.curve([mid + side * 14, 42, mid + side * 16, 48, mid + side * 22, 49])
        pinch(pen, mid + side * 22, 48, side > 0 ? -25 : 205, 1.2)
        pen.line(mid + side * 32, 27, mid + side * 32, 34).line(mid + side * 36, 24, mid + side * 36, 30)
      }
      pen.use(blue)
      for (const [x, y, r] of [
        [0, 71, 1],
        [-3, 66, 2],
        [3, 60, 2],
        [-3, 53, 3],
        [4, 47, 3],
      ])
        pen.ring(mid + x, y, r)
      pen.use()
      pen
        .curve([mid - 50, 76, mid - 20, 74, mid - 5, 73])
        .curve([mid + 5, 73, mid + 25, 75, mid + 50, 76])
      pen.path([mid - 5, 73, mid - 4, 78, mid + 4, 78, mid + 5, 73])
      smudge(pen, mid - 46, 76, 38, 3)
      ticket(pen, 'LIFT 0.-', mid + 34, 59, 34)
      pen.line(mid + 34, 69, mid + 34, 74)
    },
  },
  3: {
    tall: 68,
    art(pen, width) {
      const mid = width >> 1
      const bow = mid + 10
      const edge = bow - 17
      // Three landings, each with something to tie a rope to.
      const steps = [0, 1, 2].map((n) => [edge - 36 + n * 16, 20 + n * 12])
      pen.path([0, 20, edge - 32, 20, edge - 32, 32, edge - 16, 32, edge - 16, 44, edge, 44, edge, 65])
      pen.line(edge, 65, width - 1, 65)
      smudge(pen, 0, 50, edge - 3, 14)
      for (const [n, [x, y]] of steps.entries()) {
        pen.dot(x, y - 3, 2).line(x, y - 2, x, y)
        pen.curve([bow, 10, ((bow + x) >> 1) + 1, ((10 + y) >> 1) + 1, x, y - 4])
        pen
          .use('second')
          .words(String(n + 1), x - 8, y - 7)
          .use()
      }
      pen.curve([bow, 9, bow + 4, 26, bow + 12, 42, bow + 24, 50]).line(bow + 24, 50, width - 1, 50)
      pen.line(bow - 1, 9, width - 1, 14).line(bow + 1, 14, width - 1, 19)
      pen
        .use(grey)
        .line(bow + 8, 32, width - 1, 32)
        .line(bow + 15, 41, width - 1, 41)
        .use()
      pen.words('PUNCTUAL', bow + 10, 22)
      // What was left of the mast.
      pen.path([bow + 25, 10, bow + 25, 7, bow + 28, 8, bow + 30, 7, bow + 30, 11])
      pen.words('SOLD', bow + 28, 0, { align: 'center' })
      pen
        .use('second')
        .dotted([bow - 1, 14, bow - 1, 60], 4)
        .use()
    },
  },
  4: {
    tall: 79,
    art(pen, width) {
      const mid = width >> 1
      const x = mid + 8
      pen.line(mid - 46, 1, mid + 46, 1).line(mid - 46, 5, mid + 46, 5)
      for (const u of [-40, -13, 14, 41]) pen.line(mid + u, 1, mid + u, 5)
      smudge(pen, mid - 40, 6, 24, 4)
      // His bowl hangs the right way up, so he does not.
      const body = [-15, 25, -14, 16, -7, 11, 7, 11, 14, 16, 15, 25].map((v, n) => (n % 2 ? v : x + v))
      pen.use(grey).fill(body).use().curve(body)
      pen.line(x - 23, 26, x + 23, 26)
      pen.curve([x - 22, 27, x - 19, 35, x - 11, 41, x, 42, x + 11, 41, x + 19, 35, x + 22, 27])
      pen.path([x - 6, 43, x - 5, 45, x + 5, 45, x + 6, 43])
      pen
        .use(blue)
        .fill([x - 21, 30, x + 21, 30, x + 20, 34, x - 20, 34])
        .use()
      for (const side of [-1, 1]) {
        pen
          .use(pale)
          .dot(x + side * 5, 22, 3)
          .use()
          .ring(x + side * 5, 22, 3)
          .dot(x + side * 5, 21, 1)
        pen.curve([x + side * 15, 21, x + side * 22, 19, x + side * 22, 12])
        pinch(pen, x + side * 22, 13, -90, 0.9)
      }
      for (const v of [0, 1]) pen.arc(x, 17 + v, 8, 190, 350, 4)
      // The bough has sprung back without its stone.
      pen.curve([mid - 50, 78, mid - 36, 76, mid - 16, 71, mid + 2, 68, mid + 18, 69])
      pen.line(mid - 38, 78, mid - 16, 73)
      pen
        .line(mid - 24, 73, mid - 18, 67)
        .line(mid - 4, 69, mid, 74)
        .line(mid + 9, 68, mid + 14, 64)
      pen
        .use('second')
        .arc(mid + 12, 69, 13, -30, 30)
        .arc(mid + 12, 69, 18, -24, 24)
        .use()
    },
  },
  5: {
    tall: 78,
    art(pen, width) {
      const mid = width >> 1
      const both = (points, side) => points.map((v, n) => (n % 2 ? v : mid + side * v))
      pen.curve([
        mid - 34,
        42,
        mid - 39,
        26,
        mid - 35,
        8,
        mid - 21,
        1,
        mid + 6,
        3,
        mid + 24,
        1,
        mid + 36,
        9,
      ])
      pen.curve([mid + 36, 9, mid + 39, 26, mid + 34, 42])
      smudge(pen, mid + 24, 6, 9, 9)
      for (const side of [-1, 1]) pen.fill(both([10, 9, 24, 7, 22, 13, 12, 13], side))
      pen.path([mid - 1, 9, mid - 4, 16, mid + 3, 17])
      pen.fill([mid - 27, 22, mid + 27, 22, mid + 24, 30, mid - 24, 30])
      // The lip, and the two grooves that are worn into it.
      pen.curve([
        mid - 27,
        30,
        mid - 28,
        38,
        mid - 21,
        45,
        mid,
        47,
        mid + 21,
        45,
        mid + 28,
        38,
        mid + 27,
        30,
      ])
      for (const side of [-1, 1]) pen.fill(both([6, 32, 8, 32, 8, 44, 6, 44], side))
      // A clock that has just counted as far as they do.
      pen
        .ring(mid, 64, 13)
        .dot(mid, 64, 2)
        .line(mid, 64, mid + 5, 60)
      for (const side of [-1, 1]) {
        pen.fill(both([6, 52, 8, 52, 8, 58, 6, 58], side))
        pen.path(both([7, 74, 10, 77, 12, 77], side))
      }
      ticket(pen, 'SOLD', mid + 36, 52, 21).box(mid + 26, 62, 21, 10)
      pen.words('SOLD', mid + 36, 65, { align: 'center' })
    },
  },
  6: {
    tall: 96,
    art(pen, width) {
      const mid = width >> 1
      const [low, high] = [mid - 18, mid + 18]
      const chain = (x, y, Y) => {
        for (; y < Y; y += 6) pen.ring(x, y + 1, 1, 2).line(x, y + 4, x, y + 5)
      }
      pen
        .line(mid - 30, 1, mid + 30, 1)
        .line(mid - 3, 1, mid - 1, 17)
        .line(mid + 3, 1, mid + 1, 17)
      pen.arc(mid, 19, 18, 180, 360).ring(mid, 19, 15).dot(mid, 19, 2)
      for (const turn of [30, 90, 150]) {
        const [u, v] = [Math.cos((turn * Math.PI) / 180) * 14, Math.sin((turn * Math.PI) / 180) * 14]
        pen.line(Math.round(mid - u), Math.round(19 - v), Math.round(mid + u), Math.round(19 + v))
      }
      chain(low, 20, 56)
      chain(high, 20, 30)
      pen
        .use(pale)
        .fill(
          [-6, 33, 6, 33, 13, 40, 13, 52, 6, 59, -6, 59, -13, 52, -13, 40].map((v, n) =>
            n % 2 ? v : high + v,
          ),
        )
      pen
        .use()
        .ring(high, 46, 14)
        .use(grey)
        .ring(high - 6, 42, 3)
        .ring(high + 5, 51, 4)
        .dot(high + 6, 39, 2)
        .use()
      // Two stones and somebody small.
      pen.path([low - 15, 77, low, 56, low + 15, 77])
      for (const side of [-1, 1])
        pen.fill([5, 77, 5, 73, 8, 71, 11, 73, 12, 77].map((v, n) => (n % 2 ? v : low + side * v)))
      pen.dot(low, 66, 3).fill([low - 1, 69, low + 1, 69, low + 3, 77, low - 3, 77])
      pen.path([low - 16, 78, low + 16, 78, low + 13, 89, low - 13, 89, low - 16, 78])
      pen
        .use(grey)
        .hatch(low - 12, 80, 25, 8, 4)
        .use()
      pen.line(0, 90, mid + 2, 90)
      pen.use(blue)
      for (const [n, y] of [74, 82, 90].entries())
        for (let x = mid + 6 + n * 2; x + 10 < width; x += 10) pen.arc(x + 5, y - 2, 5, 20, 160, 4)
      pen.use()
    },
  },
  7: {
    tall: 72,
    art(pen, width) {
      const mid = width >> 1
      const apart = Math.min(34, mid - 25)
      pen.line(mid - apart - 24, 1, mid + apart + 24, 1)
      for (const x of [mid - apart, mid + apart]) {
        pen.line(x, 1, x, 15).ring(x, 17, 2)
        pen.path([x - 23, 17, x - 17, 12, x + 17, 12, x + 23, 17, x + 23, 38, x - 23, 38, x - 23, 17])
        pen.words('4', x - 18, 22, { font: 'bold' }).words('04', x + 4, 22, { font: 'bold' })
      }
      smudge(pen, mid - apart - 20, 40, 34, 4)
      // The claw holds the dot just where it belongs.
      const x = mid + apart - 5
      const hand = placed(claw, x + 6, 50, -106, 1.7)
      pen.fill(hand)
      pen.use('second').dot(x, 30, 2).use()
      pen.curve([x + 3, 50, x + 9, 61, x + 25, 66]).curve([x + 8, 49, x + 14, 56, x + 25, 60])
    },
  },
  8: {
    tall: 68,
    art(pen, width) {
      const step = (width - 108) / 6
      const floor = 58
      const bowls = [
        [12 + step, 11, 'S'],
        [47 + step * 2, 19, 'M'],
        [width - 8, 32, 'L'],
      ].map(([x, r, size]) => [Math.round(x), r, size])
      pen.line(0, floor, width - 1, floor)
      smudge(pen, bowls[0][0] + 6, floor + 2, 18, 4)
      for (const [x, r, size] of bowls) {
        const y = floor - r
        // The largest goes on where the paper does not.
        const cut = x + r >= width ? (Math.acos((width - 1 - x) / r) * 180) / Math.PI : -48
        pen.arc(x, y, r - 1, cut, 228)
        const rim = Math.round(r * 0.68)
        const top = Math.round(y - r * 0.75)
        pen.line(x - rim - 1, top, Math.min(width - 1, x + rim + 1), top)
        const wide = Math.round(r * 0.9)
        pen
          .use(blue)
          .line(x - wide, y - (r >> 2), Math.min(width - 1, x + wide), y - (r >> 2))
          .use()
        pen.words(size, Math.min(x, width - 12), floor + 5, { align: 'center' })
      }
      fish(pen, bowls[0][0] - 5, floor - 8, 0.7)
      fish(pen, bowls[1][0] - 12, floor - 14, 1.6)
      const [x] = bowls[2]
      pen
        .curve([x - 22, 34, x - 12, 27, x + 7, 25])
        .curve([x - 22, 34, x - 16, 44, x - 6, 49, x + 7, 50])
      pen
        .ring(x - 8, 34, 3)
        .dot(x - 9, 34)
        .line(x - 21, 37, x - 13, 39)
        .arc(x - 4, 38, 7, -55, 60, 8)
    },
  },
}
