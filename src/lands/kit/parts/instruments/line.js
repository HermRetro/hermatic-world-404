import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import { brush } from '../../../../art/brush.js'

// The white line of whatever is only drawn: one pixel, corners that overshoot by two, and a few dots
// of the guide lines they were set out with. And the order in which ink runs along it.
const R = Math.round
const white = '#dfeeff'
const guide = '#6fa4d8'
const wet = '#234a83'
const margin = 10

const pairs = (points) => points.slice(1).map((end, n) => [points[n], end])

// The pixels from one point to the next.
function* between([x, y], [X, Y]) {
  const long = Math.max(Math.abs(X - x), Math.abs(Y - y), 1)
  for (let i = 0; i <= long; i++) yield [R(x + ((X - x) * i) / long), R(y + ((Y - y) * i) / long)]
}

/**
 * Every pixel of a drawing as `[x, y, when]`, `when` being 0 at the ring and 1 where ink comes last.
 * It runs both ways along each line and jumps to the next one where that is nearest.
 */
export function pixelsOf(lines, ring) {
  const all = []
  let start = 0
  for (const line of lines) {
    const path = pairs(line).flatMap(([a, b]) => [...between(a, b)])
    const away = path.map(([x, y]) => Math.hypot(x - ring[0], y - ring[1]))
    const first = away.indexOf(Math.min(...away))
    const [a, z] = [line[0], line.at(-1)]
    const closed = a[0] === z[0] && a[1] === z[1]
    for (const [n, [x, y]] of path.entries()) {
      const far = Math.abs(n - first)
      all.push([x, y, away[first] + (closed ? Math.min(far, path.length - far) : far)])
    }
  }
  for (const [, , when] of all) start = Math.max(start, when)
  return all.map(([x, y, when]) => [x, y, when / (start || 1)])
}

/** Where the drawing begins and ends, seen from its foot. */
export function boundsOf(lines) {
  const points = lines.flat()
  const [xs, ys] = [points.map(([x]) => x), points.map(([, y]) => y)]
  return { left: Math.min(...xs), right: Math.max(...xs), top: Math.min(...ys), bottom: Math.max(...ys) }
}

function overshoot(b, lines) {
  for (const line of lines)
    for (const [a, z] of pairs(line)) {
      const long = Math.hypot(z[0] - a[0], z[1] - a[1])
      // Reserve construction marks for long strokes. On small details
      // they used to fill a gap that ink should visibly run through.
      if (long < 27) continue
      const [u, v] = [(z[0] - a[0]) / long, (z[1] - a[1]) / long]
      for (const [[x, y], way] of [
        [a, -1],
        [z, 1],
      ]) {
        for (const n of [1, 2]) b.d(white, x + u * way * n, y + v * way * n)
        for (const n of [5, 8]) b.d(guide, x + u * way * n, y + v * way * n)
      }
    }
}

/** The empty drawing as one picture, made once. `(ctx, x, y)` puts its foot there. */
export function drawing(lines, pixels) {
  const { left, right, top, bottom } = boundsOf(lines)
  let image = null
  return (ctx, x, y) => {
    if (!image) {
      image = canvas(right - left + 2 * margin, bottom - top + 2 * margin)
      const own = image.getContext('2d')
      own.translate(margin - left, margin - top)
      const b = brush(own)
      overshoot(b, lines)
      for (const [u, v] of pixels) b.d(white, u, v)
    }
    ctx.drawImage(image, R(x) + left - margin, R(y) + top - margin)
  }
}

/**
 * Ink on its way along the line: dark behind, a bright drop at each of its heads. It answers a painter, so
 * that the many pixels are not part of the thing and are not printed with it.
 */
export const inkOn = (pixels) => (b, x, y, ran) => {
  for (const [u, v, when] of pixels) {
    if (when > ran) continue
    b.d(wet, x + u, y + v)
    if (when > ran - 0.02 && ran < 1) b.d('#a9cdf0', x + u - 1, y + v - 1, 3, 3)
  }
}

/** Fills whatever the lines close, row by row, between two heights. */
export function filled(b, x, y, lines, color, from, to) {
  for (let v = from; v < to; v++) {
    const cuts = []
    for (const line of lines)
      for (const [[ax, ay], [bx, by]] of pairs(line))
        if (ay <= v !== by <= v) cuts.push(ax + ((v - ay) * (bx - ax)) / (by - ay))
    cuts.sort((m, n) => m - n)
    for (let i = 0; i + 1 < cuts.length; i += 2)
      b.d(color, x + R(cuts[i]), y + v, R(cuts[i + 1]) - R(cuts[i]), 1)
  }
}
