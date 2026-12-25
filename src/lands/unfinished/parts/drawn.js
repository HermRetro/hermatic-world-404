import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import { brush, ink, peach } from '../../../art/brush.js'
import { at } from '../../kit/place.js'
import { inked } from './ink.js'

// One drawing, twice: as white lines, and with ink in it in the colours of the evening. Everything is written in
// columns and rows of the land, fractions allowed, so a drawing can be held against the plan.
const size = 16
const margin = 6
const R = Math.round

const pairs = (points) => points.slice(1).map((end, n) => [points[n], end])

/** Rows of a closed shape, `[y, from, to]`. */
function* rowsOf(points) {
  const ys = points.map(([, y]) => y)
  const edges = pairs([...points, points[0]])
  for (let y = Math.min(...ys); y < Math.max(...ys); y++) {
    const cuts = edges
      .filter(([a, b]) => a[1] <= y !== b[1] <= y)
      .map(([a, b]) => a[0] + ((y - a[1]) * (b[0] - a[0])) / (b[1] - a[1]))
      .sort((a, b) => a - b)
    for (let n = 0; n + 1 < cuts.length; n += 2) yield [y, R(cuts[n]), R(cuts[n + 1])]
  }
}

function fill(b, { area, tone, shade, rim = peach }) {
  for (const [y, from, to] of rowsOf(area)) {
    b.d(tone, from, y, to - from, 1)
    if (shade)
      b.d(shade, to - Math.max(3, R((to - from) * 0.22)), y, Math.max(3, R((to - from) * 0.22)), 1)
  }
  const edges = pairs([...area, area[0]])
  for (const [[x, y], [X, Y]] of edges) b.line(ink, x, y, X, Y, 1)
  // The light comes from above and lies on whatever faces it.
  const sign = Math.sign(edges.reduce((sum, [a, z]) => sum + a[0] * z[1] - z[0] * a[1], 0))
  if (rim)
    for (const [[x, y], [X, Y]] of edges)
      if ((X - x) * sign > Math.abs(Y - y)) b.line(rim, x + sign, y + 1, X - sign, Y + 1, 1)
}

/**
 * A drawing on its own, for a thing that moves as well: `lines` and `px` in pixels from the foot of the square
 * `ring`, `paint(ctx, x, y)` puts it down in colour.
 * @param {any} drawn
 */
export function drawing({ ring: [col, row], parts, strokes = [], outside = [], detail = null }) {
  const px = (c, r) => [R((c - col) * size) - size / 2, R((r - row - 1) * size)]
  const all = (points) => points.map(([c, r]) => px(c, r))
  const lines = [
    ...parts.flatMap(({ area, lines: own }) => own ?? [[...area, area[0]]]),
    ...strokes,
    ...outside,
  ].map(all)
  const points = lines.flat()
  const left = Math.min(...points.map(([x]) => x)) - margin
  const top = Math.min(...points.map(([, y]) => y)) - margin
  const wide = Math.max(...points.map(([x]) => x)) + margin - left
  const tall = Math.max(...points.map(([, y]) => y)) + margin - top
  let image = null
  const draw = () => {
    image = canvas(wide, tall)
    const ctx = image.getContext('2d')
    ctx.translate(-left, -top)
    const b = brush(ctx, 77)
    for (const part of parts) fill(b, { ...part, area: all(part.area) })
    for (const line of strokes.map(all)) for (const [a, z] of pairs(line)) b.line(ink, ...a, ...z, 1)
    detail?.(b, px)
    return image
  }
  return { lines, px, paint: (ctx, x, y) => ctx.drawImage(image ?? draw(), R(x) + left, R(y) + top) }
}

/**
 * - `ring` column and row of the square its ring is in; `hidden` for one without a ring, then that is only where
 *   it is counted from. `mouth` puts it elsewhere, in pixels from the foot of that square
 * - `parts` `[{ area: [[col, row], …], tone, shade, rim, lines }]`, closed shapes from the back to the front. `lines`
 *   replaces the outline of that shape, for one with a gap or without a side
 * - `strokes` lines inside it; `detail(b, px)` paints on the filled one, `px(col, row)` answering pixels
 * - `outside` lines that only the drawing has, because with ink something else is there in their place
 * - `boards` `[[first, last, row], …]` what one can stand on
 * - `gaps` as for `outline`, `at` in columns and rows
 * - `alive` it is something else that shows it once it is real, a ride for instance
 * - `rises(it, b)` paints that something else while its ink still climbs or sinks
 */
export function drawn({
  id,
  ring,
  hidden = false,
  mouth = [0, -size / 2],
  parts,
  strokes = [],
  outside = [],
  detail = null,
  boards = [],
  gaps = [],
  light = null,
  alive = false,
  rises = null,
  ...more
}) {
  const { lines, px, paint } = drawing({ ring, parts, strokes, outside, detail })
  return at(
    ring[0],
    ring[1],
    inked({
      id,
      lines,
      ring: hidden ? undefined : mouth,
      solid: boards.map(([a, z, r]) => [px(a, r)[0], px(z + 1, r)[0], px(a, r)[1]]),
      gaps: gaps.map((gap) => ({ ...gap, at: px(...gap.at) })),
      becomes: {
        paint(it, b) {
          if (!alive) paint(b.ctx, it.x, it.y)
          if (!it.real) rises?.(it, b)
        },
        ...(light && { light }),
      },
      ...more,
    }),
  )
}
