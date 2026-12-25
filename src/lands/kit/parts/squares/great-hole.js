import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import { brush, ink } from '../../../../art/brush.js'
import { gold } from '@hermretro/hermatic-engine/rendering/batch'
import { emit } from '../../../../lighting/lights.js'
import { great } from './art/great.js'
import { greats } from './list.js'
import { seam } from './hole.js'
import { greatViews } from './views.js'

const R = Math.round
const cell = 16
const large = 5 * cell

/**
 * Which pixels a great square is made of, as `[x, y, w, h]` from its upper left corner. One part in
 * twenty-five stayed behind in the landmark, so its hole is not quite square either.
 */
export function maskOf(art) {
  const [col, row] = greats[art].gap
  const rects = []
  if (row > 0) rects.push([0, 0, large, row * cell])
  if (col > 0) rects.push([0, row * cell, col * cell, cell])
  if (col < 4) rects.push([(col + 1) * cell, row * cell, (4 - col) * cell, cell])
  if (row < 4) rects.push([0, (row + 1) * cell, large, (4 - row) * cell])
  return rects
}

/** Everything `paint` draws, but only where the great square is. `(x, y)` is its upper left corner. */
export function within(ctx, art, x, y, paint) {
  ctx.save()
  ctx.beginPath()
  for (const [u, v, w, h] of maskOf(art)) ctx.rect(x + u, y + v, w, h)
  ctx.clip()
  paint()
  ctx.restore()
}

const faces = new Map()
/** The picture on a great square, painted once. */
export function faceOf(art) {
  let image = faces.get(art)
  if (image) return image
  image = canvas(large, large)
  great[art](brush(image.getContext('2d')))
  faces.set(art, image)
  return image
}

const pale = '#e9e4d4'
// One pale pixel round the cut, also round the corner that was left standing.
function rim(b, art, x, y) {
  const [col, row] = greats[art].gap
  within(b.ctx, art, x, y, () => {
    b.d(pale, x, y, large, 1)
    b.d(pale, x, y + large - 1, large, 1)
    b.d(pale, x, y, 1, large)
    b.d(pale, x + large - 1, y, 1, large)
    b.d(pale, x + col * cell - 1, y + row * cell - 1, cell + 2, cell + 2)
  })
}

const cut = {
  hole: true,
  layer: -4,
  mark: (it) => (it.filled ? null : 'left'),
  start: (it, w) => Object.assign(it, { at: -99, filled: w.on(it.land, it.sets) }),
  step(it, w) {
    if (it.filled || !w.on(it.land, it.sets)) return
    it.filled = true
    it.at = w.time
  },
  paint(it, b, w, t) {
    const { ctx } = b
    const [x, y] = [R(it.x) - large / 2, R(it.y) - large]
    if (it.filled) {
      if (it.paints) within(ctx, it.art, x, y, () => ctx.drawImage(faceOf(it.art), x, y))
      if (w.time - it.at < 2.4) seam(it, b, w, x, y, large)
      return
    }
    const shift = Math.max(-20, Math.min(20, (it.x - w.hero.x) / 24))
    within(ctx, it.art, x, y, () => {
      ctx.translate(x, y)
      greatViews[it.art](b, shift, w.reduced ? 0 : t)
      // The old road is a pixel or two thick.
      b.d(ink, 0, 0, large, 2)
      b.d(ink, 0, 0, 2, large)
      ctx.translate(-x, -y)
    })
    rim(b, it.art, x, y)
    emit(ctx, it.x, it.y - large / 2, 70, gold, 0.25)
  },
}

/**
 * The hole a great square left in its landmark, with the land it fell into behind it. It knows its place
 * by itself: `greatHole({ art: 'seam' })` in the list of things of the old road.
 *
 * - `paints: true` it also draws the piece once that is home, for a landmark that has no such drawing
 */
export function greatHole({ art, ...own }) {
  const { home } = greats[art]
  if (!home) throw Error('The piece from ' + art + ' has no hole on the old road')
  const sets = 'road/home-' + art
  return { kind: cut, free: true, id: 'great-' + art, art, sets, ...home, w: large, h: large, ...own }
}
