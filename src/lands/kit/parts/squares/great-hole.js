import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import { brush, ink } from '../../../../art/brush.js'
import { gold } from '@hermretro/hermatic-engine/rendering/batch'
import { emit } from '../../../../lighting/lights.js'
import { size } from '../../tiles.js'
import { complete, listed } from './listed.js'
import { seam } from './hole.js'

const R = Math.round
const large = 5 * size

/**
 * Which pixels a great square is made of, as `[x, y, w, h]` from its upper left corner. One part in
 * twenty-five stayed behind in the landmark, so its hole is not quite square either: `gap` is its place.
 */
export function maskOf([col, row]) {
  const rects = []
  if (row > 0) rects.push([0, 0, large, row * size])
  if (col > 0) rects.push([0, row * size, col * size, size])
  if (col < 4) rects.push([(col + 1) * size, row * size, (4 - col) * size, size])
  if (row < 4) rects.push([0, (row + 1) * size, large, (4 - row) * size])
  return rects
}

/** Everything `paint` draws, but only where the great square is. `(x, y)` is its upper left corner. */
export function within(ctx, gap, x, y, paint) {
  ctx.save()
  ctx.beginPath()
  for (const [u, v, w, h] of maskOf(gap)) ctx.rect(x + u, y + v, w, h)
  ctx.clip()
  paint()
  ctx.restore()
}

const faces = new Map()
/** The picture on a great square, painted once. */
export function faceOf({ art, picture }) {
  let image = faces.get(art)
  if (image) return image
  image = canvas(large, large)
  picture(brush(image.getContext('2d')))
  faces.set(art, image)
  return image
}

const pale = '#e9e4d4'
// One pale pixel round the cut, also round the corner that was left standing.
function rim(b, gap, x, y) {
  const [col, row] = gap
  within(b.ctx, gap, x, y, () => {
    b.d(pale, x, y, large, 1)
    b.d(pale, x, y + large - 1, large, 1)
    b.d(pale, x, y, 1, large)
    b.d(pale, x + large - 1, y, 1, large)
    b.d(pale, x + col * size - 1, y + row * size - 1, size + 2, size + 2)
  })
}

const cut = {
  hole: true,
  layer: -4,
  mark: (it) => (it.filled ? null : 'left'),
  start(it, w) {
    const { home, gap, picture, view, sets } = listed(w, 'great', it.art)
    if (!home) throw Error('The piece from ' + it.art + ' has no hole')
    complete(it, { gap, picture, view, sets })
    // Where its land has not said so, it lies where the list says.
    it.homeX ??= home.x
    it.homeY ??= home.y
    Object.assign(it, { x: it.homeX, y: it.homeY, at: -99, filled: w.on(it.land, it.sets) })
  },
  step(it, w) {
    if (it.filled || !w.on(it.land, it.sets)) return
    it.filled = true
    it.at = w.time
  },
  paint(it, b, w, t) {
    const { ctx } = b
    const [x, y] = [R(it.x) - large / 2, R(it.y) - large]
    if (it.filled) {
      if (it.paints) within(ctx, it.gap, x, y, () => ctx.drawImage(faceOf(it), x, y))
      if (w.time - it.at < 2.4) seam(it, b, w, x, y, large)
      return
    }
    const shift = Math.max(-20, Math.min(20, (it.x - w.hero.x) / 24))
    within(ctx, it.gap, x, y, () => {
      ctx.translate(x, y)
      it.view(b, shift, w.reduced ? 0 : t)
      // The old road is a pixel or two thick.
      b.d(ink, 0, 0, large, 2)
      b.d(ink, 0, 0, 2, large)
      ctx.translate(-x, -y)
    })
    rim(b, it.gap, x, y)
    emit(ctx, it.x, it.y - large / 2, 70, gold, 0.25)
  },
}

/**
 * The hole a great square left in its landmark, with the land it fell into behind it. It knows its place
 * by itself: `greatHole({ art: 'seam' })` in the list of things of the old road.
 *
 * - `paints: true` it also draws the piece once that is home, for a landmark that has no such drawing
 */
export const greatHole = ({ art, ...own }) => ({
  kind: cut,
  free: true,
  id: 'great-' + art,
  art,
  w: large,
  h: large,
  ...own,
})
