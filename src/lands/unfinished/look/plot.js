import { size } from '../../kit/tiles.js'
import { col, row } from './place.js'

// White line on blue paper that is part of the wall. It is drawn once into plain memory, so the ground cuts it
// off exactly where the wall ends, and asked for pixel by pixel after that.
export const faint = 1
export const drawnLine = 2

/** A sheet of `cols` by `rows` squares whose upper left corner is at `at`. `draw(pen)` works in squares of the land. */
export function plot({ at: [left, top], cols, rows }, draw) {
  const [wide, tall] = [cols * size, rows * size]
  const [x0, y0] = [col(left), row(top)]
  let map = null
  const make = () => {
    map = new Uint8Array(wide * tall)
    draw(penOn(map, wide, tall, left, top))
    return map
  }
  return (x, y) => {
    const [u, v] = [x - x0, y - y0]
    return u < 0 || v < 0 || u >= wide || v >= tall ? 0 : (map ?? make())[v * wide + u]
  }
}

function penOn(map, wide, tall, left, top) {
  let ink = faint
  const dot = (x, y) => {
    const [u, v] = [Math.round(x), Math.round(y)]
    if (u >= 0 && v >= 0 && u < wide && v < tall) map[v * wide + u] = Math.max(ink, map[v * wide + u])
  }
  const px = ([c, r]) => [(c - left) * size, (r - top) * size]
  const pen = {
    /** How strong the next lines are. */
    ink(value) {
      ink = value
      return pen
    },
    /** `dots` `[on, off]` in pixels breaks a line, `over` lets it run on past both ends. */
    line(from, to, { dots = [1, 0], over = 0 } = {}) {
      const [[x, y], [X, Y]] = [px(from), px(to)]
      const long = Math.max(Math.abs(X - x), Math.abs(Y - y), 1)
      for (let n = -over; n <= long + over; n++)
        if (((n % (dots[0] + dots[1])) + dots[0] + dots[1]) % (dots[0] + dots[1]) < dots[0])
          dot(x + ((X - x) * n) / long, y + ((Y - y) * n) / long)
      return pen
    },
    path(points, options) {
      for (let n = 1; n < points.length; n++) pen.line(points[n - 1], points[n], options)
      return pen
    },
    box([c, r], [C, R], options) {
      return pen.path(
        [
          [c, r],
          [C, r],
          [C, R],
          [c, R],
          [c, r],
        ],
        options,
      )
    },
    /** Part of a circle, angles in quarter turns from the right and downwards. */
    round(middle, radius, { from = 0, to = 4, dots = [1, 0] } = {}) {
      const [x, y] = px(middle)
      const far = radius * size
      const steps = Math.ceil(far * Math.abs(to - from) * 1.6)
      for (let n = 0; n <= steps; n++) {
        if (n % (dots[0] + dots[1]) >= dots[0]) continue
        const turn = ((from + ((to - from) * n) / steps) * Math.PI) / 2
        dot(x + far * Math.cos(turn), y + far * Math.sin(turn))
      }
      return pen
    },
    /** A measure between two points, with an arrow at both ends. */
    measure(from, to) {
      pen.line(from, to, { dots: [6, 2] })
      const upright = from[0] === to[0]
      for (const [[c, r], way] of [
        [from, 1],
        [to, -1],
      ])
        for (const side of [-0.3, 0.3])
          pen.line([c, r], upright ? [c + side, r + way * 0.6] : [c + way * 0.6, r + side])
      return pen
    },
    /** Any curve, as `at(0 to 1)` answering column and row. */
    curve(at, steps = 400, options) {
      return pen.path(
        Array.from({ length: steps + 1 }, (_, n) => at(n / steps)),
        options,
      )
    },
  }
  return pen
}
