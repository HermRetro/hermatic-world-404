import { cream } from '../../../art/brush.js'
import { emit } from '../../../lighting/lights.js'
import { seen } from '../../kit/paint/flood.js'
import { colOf, leftOf, rowOf, size, topOf } from '../../kit/tiles.js'
import { dry, hemAt } from './line.js'

// What one sees of both borders: a cream thread, cross stitched every sixteen pixels, with the skin of the
// water behind it. Through rock only the stitches go on, so that one can follow it from storey to storey.
const R = Math.round
const edge = '#b7e3d0'
const foam = '#5fb3ae'
const dim = '#8a6a62'
const kick = 0.15

const open = (w, x, y) => !w.plane.filled(x, y, y + size)

function cross({ d }, x, y, tone, lean = 0) {
  for (let n = -3; n <= 3; n++) {
    d(tone, x + n, y + n + lean)
    d(tone, x + n, y - n + lean)
  }
}

function upright(it, b, w, t) {
  const { d, ctx } = b
  const { land } = it
  const { line, snag } = land.state
  const view = seen(b)
  if (line < view.left - 60 || line > view.right + 60) return
  const pull = snag && w.time - snag.at < 0.35 ? snag : null
  const top = Math.max(land.top, topOf(rowOf(view.top)))
  const bottom = Math.min(land.bottom - 2 * size, view.bottom)
  const surface = land.top + 6 * size + 3
  // It gives by a few pixels round whoever is in its way.
  const bulge = (y) =>
    pull && Math.abs(y - pull.y) < 40
      ? R(4 * Math.cos(((y - pull.y) / 40) * 1.57)) * -(land.state.way ?? 1)
      : 0
  for (let y = top; y < bottom; y += size) {
    const free = open(w, line, y) || open(w, line - 1, y)
    // While it moves the stitches run through the cloth like a zip.
    const run = w.ticks - land.state.led < 3 && !w.reduced ? R((land.state.line * 0.5) % size) : 0
    const x = line + bulge(y + 8)
    if (!free) {
      if (rowOf(y) % 2) cross(b, x, y + 8, dim)
      else d(dim, x, y + 5, 1, 6)
      continue
    }
    const wetHere = open(w, line, y) && y + size > surface
    if (wetHere) {
      const from = Math.max(y, surface)
      const tall = y + size - from
      ctx.globalAlpha = 0.8
      d(edge, x + 1, from, 2, tall)
      ctx.globalAlpha = 0.35
      d(foam, x + 3, from, 4, tall)
      ctx.globalAlpha = 0.7
      // Small flat waves climb it.
      const climb = w.reduced ? 0 : R(t * 14) % 24
      for (let v = Math.floor((from + climb) / 24) * 24 - climb; v < from + tall; v += 24)
        if (v >= from) d(edge, x + 4, v, 5 + ((v * 7) % 4), 1)
      ctx.globalAlpha = 1
    }
    d(cream, x, y, 1, size)
    cross(b, x, y + 8 + (run && run < 8 ? 1 : 0), cream)
  }
  for (let y = top + 24; y < bottom; y += 56)
    if (open(w, line, y) || open(w, line - 1, y)) emit(ctx, line, y, 48, 0x93beff, 0.55)
}

function flat(it, b, w, t) {
  const { d, ctx } = b
  const { land } = it
  const y = R(land.state.low)
  const view = seen(b)
  const [left, right] = [Math.max(view.left, land.left), Math.min(view.right, hemRight(land))]
  if (left >= right || y < view.top - 20 || y > view.bottom + 20) return
  for (let x = leftOf(colOf(left)); x < right; x += size) {
    const col = colOf(x)
    if (w.plane.filled(x + 8, y - 6, y + 6)) {
      if (col % 2) cross(b, x + 8, y, dim)
      else d(dim, x + 5, y, 6, 1)
      continue
    }
    const wave = (u) => (w.reduced ? 0 : R(1.1 * Math.sin(u * 0.12 + t * 1.7)))
    for (let u = x; u < x + size; u += 4) {
      ctx.globalAlpha = 0.35
      d(foam, u, y - 5 + wave(u), 4, 3)
      ctx.globalAlpha = 0.85
      d(edge, u, y - 2 + wave(u), 4, 2)
      ctx.globalAlpha = 1
    }
    d(cream, x, y, size, 1)
    cross(b, x + 8, y, cream)
    if (col % 4 === 0) emit(ctx, x + 8, y, 46, 0x93beff, 0.5)
  }
}
const hemRight = (land) => land.left + (land.state.low > land.top + 50 * size ? 40 : 38) * size

const kind = {
  always: true,
  layer: 9,
  // Wherever she is in the land, some of it may be in sight.
  start(it) {
    const { land } = it
    Object.assign(it, { x: (land.left + land.right) / 2, y: land.bottom, w: land.right - land.left })
    it.h = land.bottom - land.top
  },
  // Out of the standing water one kicks off as from a wall: for a moment a jump is as good as from the ground.
  push(it, w, h) {
    const out = it.swam && !h.swimming && Math.abs(h.x - it.land.state.line) < size
    if (out && w.plane.pageAt(R(h.x), R(h.y) - 20) === dry) h.coyote = kick
    it.swam = h.swimming
  },
  over(it, b, w, t) {
    upright(it, b, w, t)
    if (it.land.state.low < hemAt(it.land, 58)) flat(it, b, w, t)
  },
}

/** Both borders, once for the whole land. */
export const seam = () => ({ kind, id: 'line', x: 0, y: 0, free: true })
