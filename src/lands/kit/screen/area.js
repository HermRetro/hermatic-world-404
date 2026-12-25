import { size, colOf, rowOf, leftOf, topOf } from '../tiles.js'
import { speck, drift } from '../paint/raster.js'

// Where an effect lies, in whole pixels of the picture.

/** The part of an area the camera can see, or null. */
export function visible(area, { ox, oy, W, H }) {
  const { left, top, right, bottom } =
    'radius' in area
      ? {
          left: area.x - area.radius,
          top: area.y - area.radius,
          right: area.x + area.radius,
          bottom: area.y + area.radius,
        }
      : area
  const x = Math.max(0, Math.round(left) - ox)
  const y = Math.max(0, Math.round(top) - oy)
  const w = Math.min(W, Math.round(right) - ox) - x
  const h = Math.min(H, Math.round(bottom) - oy) - y
  return w > 0 && h > 0 ? { x, y, w, h } : null
}

/** Joins the squares of the shared grid that `holds` into runs, cut off at the edges of a box. */
export function runs(box, { ox, oy }, holds) {
  const list = []
  const last = colOf(box.x + ox + box.w - 1)
  for (let row = rowOf(box.y + oy); topOf(row) < box.y + oy + box.h; row++) {
    const y = Math.max(box.y, topOf(row) - oy)
    const h = Math.min(box.y + box.h, topOf(row + 1) - oy) - y
    let from = null
    for (let col = colOf(box.x + ox); col <= last + 1; col++) {
      const on = col <= last && holds(col, row)
      if (on && from === null) from = col
      if (on || from === null) continue
      const x = Math.max(box.x, leftOf(from) - ox)
      list.push([x, y, Math.min(box.x + box.w, leftOf(col) - ox) - x, h])
      from = null
    }
  }
  return list
}

/**
 * The rectangles an effect covers. It arrives a square at a time, in patches, and
 * a round one has an edge made of squares.
 */
export function cover(area, box, level, view) {
  const round = 'radius' in area
  if (level >= 1 && !round) return [[box.x, box.y, box.w, box.h]]
  const arrived = (col, row) =>
    drift(col * 0.21, row * 0.27, 61) * 0.7 + speck(col, row, 62) * 0.3 < level * 1.02
  const within = (col, row) =>
    Math.hypot(leftOf(col) + size / 2 - area.x, topOf(row) + size / 2 - area.y) < area.radius
  return runs(box, view, (col, row) => (!round || within(col, row)) && (level >= 1 || arrived(col, row)))
}
