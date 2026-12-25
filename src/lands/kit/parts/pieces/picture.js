import { painted } from '../../paint/cells.js'
import { frame } from '../../paint/patience.js'

// A map is painted by the painter of the ground, in the same materials, once, and copied from then on.
const R = Math.round
const cells = painted()
const pages = new WeakMap()
let made = 0
let last = -1

/** The map as the painter wants it: a small land with the look of the one it belongs to. */
function paper(shape, look, back) {
  if (!pages.has(shape)) pages.set(shape, new Map())
  const looks = pages.get(shape)
  if (!looks.has(look)) looks.set(look, new Map())
  const walls = looks.get(look)
  if (!walls.has(back))
    walls.set(back, { ...shape.land, id: 'piece-' + made++, look, def: { rooms: [{ back }] } })
  return walls.get(back)
}

/** Copies what is in sight of a map onto the picture, its upper left corner at `left, top`. */
export function show(ctx, shape, look, back, left, top) {
  const land = paper(shape, look, back)
  const { e, f } = ctx.getTransform()
  const [x, y] = [R(left) + shape.dx, R(top) + shape.dy]
  // What of the sheet lies in the picture.
  const from = [Math.max(land.left, -e - x), Math.max(land.top, -f - y)]
  const to = [
    Math.min(land.right, ctx.canvas.width - e - x),
    Math.min(land.bottom, ctx.canvas.height - f - y),
  ]
  if (from[0] < to[0] && from[1] < to[1]) {
    ctx.save()
    ctx.translate(x, y)
    cells.show(ctx, land, [{ name: 'now', rects: [[...from, to[0] - from[0], to[1] - from[1]]] }])
    ctx.restore()
  }
  if (last === frame()) return
  last = frame()
  cells.tidy()
}
