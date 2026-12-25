import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import { painted } from '../../paint/cells.js'
import { shelf } from '../machinery.js'

// A map is painted by the painter of the ground, in the same materials, once, and copied from then on.
const R = Math.round
const cells = painted()
const pages = new WeakMap()
let made = 0
let frame = null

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
export function show(ctx, shape, look, back, left, top, t) {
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
  if (t === frame) return
  frame = t
  cells.tidy()
}

const shade = shelf((w, h) => canvas(w, h))

/**
 * The same for what stands before her. The night has fallen by then, so it brings its own, and it can
 * fade away.
 */
export function showFront(ctx, shape, look, back, left, top, t, part, dark) {
  if (part <= 0) return
  const { width, height } = ctx.canvas
  const image = shade(width, height)
  const ink = image.getContext('2d')
  const { e, f } = ctx.getTransform()
  ink.setTransform(1, 0, 0, 1, 0, 0)
  ink.clearRect(0, 0, width, height)
  ink.setTransform(1, 0, 0, 1, e, f)
  show(ink, shape, look, back, left, top, t)
  ink.setTransform(1, 0, 0, 1, 0, 0)
  if (dark > 0.02) {
    ink.globalCompositeOperation = 'source-atop'
    ink.globalAlpha = Math.min(1, dark)
    ink.fillStyle = '#060917'
    ink.fillRect(0, 0, width, height)
    ink.globalAlpha = 1
    ink.globalCompositeOperation = 'source-over'
  }
  ctx.save()
  ctx.globalAlpha = part
  ctx.drawImage(image, -e, -f)
  ctx.restore()
}
