import { size } from '../../kit/tiles.js'
import { dry, wet } from './line.js'
import { left, top } from '../place.js'

// Small helps for whatever has to do with both sides at once.

/** The middle of a column and the upper line of a row, in world pixels. */
export const across = (col) => left + (col + 0.5) * size
export const floorOf = (row) => top + row * size
/** The skin of the great sea. */
export const surface = floorOf(6) + 3

export const pageAt = (w, x, y) => w.plane.pageAt(Math.round(x), Math.round(y))
export const isWet = (w, x, y) => pageAt(w, x, y) === wet
export const isDry = (w, x, y) => pageAt(w, x, y) === dry

/**
 * Paints something that comes in from above the rooms: the rock of the roof stays before it, whatever its shape.
 * Only for the wet side, and only for as long as it is up there.
 */
export function underRoof(b, w, [from, to], draw) {
  const { ctx } = b
  const step = 4
  ctx.save()
  ctx.beginPath()
  for (let x = Math.round(from); x < to; x += step) {
    let y = floorOf(0)
    while (y < floorOf(12) && w.plane.filled(x, y, y + 1, false, wet)) y += 1
    ctx.rect(x, y, step, floorOf(60) - y)
  }
  ctx.clip()
  draw()
  ctx.restore()
}

/**
 * Paints something large that belongs to one side only: where the other one is, nothing of it shows.
 * `draw` is asked for only if any of it can be seen.
 */
export function onSide(b, it, side, [from, to], draw) {
  const { line } = it.land.state
  const [a, z] = side === wet ? [Math.max(from, line), to] : [from, Math.min(to, line)]
  if (a >= z) return
  const { ctx } = b
  if (a === from && z === to) return void draw()
  ctx.save()
  ctx.beginPath()
  ctx.rect(a, it.land.top - 400, z - a, it.land.bottom - it.land.top + 800)
  ctx.clip()
  draw()
  ctx.restore()
}
