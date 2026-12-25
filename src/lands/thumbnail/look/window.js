import { across, block, corner, down } from '../lattice.js'
import { speck } from '../../kit/paint/raster.js'

// The distance is seen through the blocks of the land. Which of them are there, which have light on them, and
// where they lie in the pixels of a layer: sky, ranges and everybody who lives in them ask here.

// Past the edge of the land its dots thin out, and the ordinary evening is behind them.
const thins = 13

// Most of the hill is rock and rooms on every page, and what lies behind that is never painted. Rock ends in
// a ragged edge, so whatever has a square of air beside it counts as open.
const skies = new WeakMap()
export function open(col, row, { def }) {
  if (col < 0 || row < 0 || col >= across || row >= down) return true
  if (!skies.has(def)) {
    const air = new Set()
    for (const { at, map, pages = {} } of def.rooms)
      for (const lines of [map, ...Object.values(pages).map(([one]) => one.map)])
        for (const [r, line] of (Array.isArray(lines) ? lines : lines.trim().split('\n')).entries())
          for (let c = line.indexOf(':'); c >= 0; c = line.indexOf(':', c + 1)) {
            const [x, y] = [at[0] * 40 + c, at[1] * 20 + r]
            for (const u of [-1, 1])
              for (const v of [-1, 1]) air.add(((y + v) >> 1) * across + ((x + u) >> 1))
          }
    skies.set(def, air)
  }
  return skies.get(def).has(row * across + col)
}

/** Whether a block of the distance is there at all, and could be seen. */
export function there(col, row, land) {
  if (!open(col, row, land)) return false
  const x = corner[0] + col * block
  // Under the hill they end sooner than beside it.
  const under = (land.bottom - corner[1] - (row + 1) * block) * 4
  const edge = Math.min(x - land.left, land.right - x - block, under) / block
  if (edge >= thins) return true
  return speck(col, row, 77) * 0.55 + speck(col, 0, 78) * 0.45 < (edge + 1.5) / thins
}

/** Whether a block has light on it. */
export const lit = (col, row, land) =>
  col >= 0 && row >= 0 && col < across && row < down && land.state.sharp?.[row * across + col] === 1

/** Goes through the dots in sight: `each(x, col, first row, last row)`, x in the pixels of the layer. */
export function dots(s, size, each) {
  const [left, top] = [s.left + s.dx, s.top + s.dy]
  const c0 = Math.floor((left - corner[0]) / size)
  const c1 = Math.floor((s.right + s.dx - 1 - corner[0]) / size)
  const r0 = Math.floor((top - corner[1]) / size)
  const r1 = Math.floor((s.bottom + s.dy - 1 - corner[1]) / size)
  for (let c = c0; c <= c1; c++) each(corner[0] + c * size - s.dx, c, r0, r1)
}
export const rowTop = (s, row, size) => corner[1] + row * size - s.dy

/**
 * The blocks in sight that are painted as they really are, as long rows in the pixels of the layer: those with
 * light on them, or `all` of them.
 */
export function windows(s, land, all = false) {
  const rows = []
  const r0 = Math.floor((s.top + s.dy - corner[1]) / block)
  const r1 = Math.floor((s.bottom + s.dy - 1 - corner[1]) / block)
  const c0 = Math.floor((s.left + s.dx - corner[0]) / block)
  const c1 = Math.floor((s.right + s.dx - 1 - corner[0]) / block)
  for (let r = r0; r <= r1; r++) {
    let run = null
    for (let c = c0; c <= c1; c++) {
      if (!(all || lit(c, r, land)) || !there(c, r, land)) run = null
      else if (run) run.w += block
      else {
        run = { x: corner[0] + c * block - s.dx, y: corner[1] + r * block - s.dy, w: block }
        rows.push(run)
      }
    }
  }
  return rows
}

/** Paints only where these rows are. */
export function within(ctx, rows, paint) {
  if (!rows.length) return
  ctx.save()
  ctx.beginPath()
  for (const { x, y, w } of rows) ctx.rect(x, y, w, block)
  ctx.clip()
  paint()
  ctx.restore()
}
