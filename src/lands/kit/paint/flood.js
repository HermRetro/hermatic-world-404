import { cream } from '../../../art/brush.js'
import { away } from '../boxes.js'
import { holds } from '../world/water.js'
import { openings } from './openings.js'
import { speck } from './raster.js'

// Pools as they lie in a room: up to the rock, with a skin wherever they touch the air.
const R = Math.round
const step = 8

/** What the camera sees, in the coordinates of the world. */
export function seen({ ctx }) {
  const { e, f } = ctx.getTransform()
  return { left: -e, top: -f, right: ctx.canvas.width - e, bottom: ctx.canvas.height - f }
}

/** Whether a light over still water has a double in it: only as deep as the reflection goes, and never in rock. */
export function doubled({ surface }, w, { left, right, deep }, x, y) {
  const v = 2 * surface - y
  if (x <= left || x >= right || y >= surface || v >= surface + deep) return false
  return !w.plane.filled(x, Math.floor(v), Math.floor(v) + 1)
}

const cut = (a, b) => ({
  left: Math.max(a.left, b.left),
  top: Math.max(a.top, b.top),
  right: Math.min(a.right, b.right),
  bottom: Math.min(a.bottom, b.bottom),
})

// Water with two sides is brightest at both of them and has no dark bottom.
const veils = [
  [0, 8, 0.4],
  [8, 22, 0.47],
  [22, 400, 0.53],
]
function clear(ctx, tone, x, y, wide, tall, top, line, bottom) {
  ctx.fillStyle = tone
  for (const [a, b, alpha] of veils) {
    ctx.globalAlpha = alpha
    for (const [from, to] of [
      [top + a, Math.min(line, top + b)],
      [Math.max(line, bottom - b), bottom - a],
    ]) {
      const [v0, v1] = [Math.max(y, from), Math.min(y + tall, to)]
      if (v0 < v1) ctx.fillRect(x, v0, wide, v1 - v0)
    }
  }
  ctx.globalAlpha = 1
}

/** The middle of two-sided water: a pale line with bright dashes on it, and silt that hangs on both sides. */
export function seam(ctx, left, right, y, t) {
  ctx.fillStyle = cream
  ctx.globalAlpha = 0.4
  ctx.fillRect(left, y, right - left, 1)
  const drift = R(t * 5)
  for (let u = Math.floor((left - drift) / 23) * 23; u + drift < right; u += 23) {
    const from = Math.max(left, u + drift + R(speck(u, 1) * 9))
    const to = Math.min(right, from + 3 + R(speck(u, 2) * 5))
    ctx.globalAlpha = 0.95
    if (from < to) ctx.fillRect(from, y, to - from, 1)
    ctx.globalAlpha = 0.42
    for (const n of [3, 4]) {
      const x = u + R(drift * 0.5 + speck(u, n) * 23)
      if (x >= left && x < right)
        ctx.fillRect(x, y + (n % 2 ? 1 : -1) * (2 + R(speck(u, n + 4) * 6)), 1, 1)
    }
  }
  ctx.globalAlpha = 1
}

// Pieces of an edge next to each other are drawn as one, so its waves run on without a break.
function joined(pieces) {
  pieces.sort((a, b) => a[0] - b[0])
  const whole = []
  for (const [from, to] of pieces) {
    const last = whole.at(-1)
    if (last && last[1] >= from) last[1] = Math.max(last[1], to)
    else whole.push([from, to])
  }
  return whole
}

// Where it stands free it has a skin on its sides as well, whose waves climb.
function side(ctx, w, skin, pool, view, x, way, t) {
  const beyond = way > 0 ? x : x - 1
  if (beyond < view.left || beyond > view.right) return
  ctx.fillStyle = skin
  for (let y = Math.max(pool.top, view.top); y < Math.min(pool.bottom, view.bottom); y += step) {
    const tall = Math.min(step, pool.bottom - y)
    if (w.plane.filled(beyond, y, y + tall) || wet(w, beyond, y + 1)) continue
    const lean = R(0.8 * Math.sin(y * 0.13 + t * 2.4))
    ctx.globalAlpha = 0.85
    ctx.fillRect(x - (way > 0 ? 1 : 0) + lean, y, 1, tall)
    ctx.globalAlpha = 0.28
    ctx.fillRect(x + (way > 0 ? -3 : 1) + lean, y, 2, tall)
  }
  ctx.globalAlpha = 1
}
const wet = (w, x, y) =>
  w.pools.some((pool) => !away(pool, false) && holds(pool, x, y)) || w.plane.wet(x, y)

/**
 * Paints a pool in the look of `waters`. `line` is the middle where it has two sides; `wave` 0 is a sheet of
 * glass, 1 the usual; `run` how far its current has carried things, in pixels.
 */
export function flood(b, w, look, pool, t, { line = null, wave = 1, run = 0 } = {}) {
  const { ctx } = b
  const view = seen(b)
  const area = cut(pool, view)
  if (area.left >= area.right || area.top >= area.bottom + 4) return
  const { level = pool.top } = pool
  const deep = pool.bottom - level
  const above = []
  const below = []
  openings(w, area, (left, top, right, bottom) => {
    const at = [left, top, right - left, bottom - top]
    if (line === null) look.body(ctx, ...at, top - level)
    else clear(ctx, look.tones.shallow, ...at, level, line, pool.under ?? pool.bottom)
    if (top === level) above.push([left, right])
    if (bottom !== pool.bottom) return
    for (let x = left; x < right; x += step)
      if (!w.plane.filled(x, bottom + 3, bottom + 4) && !wet(w, x, bottom + 3))
        below.push([x, Math.min(right, x + step)])
  })
  // Its waves go on without a break where she has been moved to a place that looks the same.
  const { shifted = 0 } = w
  ctx.save()
  ctx.translate(shifted, 0)
  for (const [from, to] of joined(above)) {
    look.edge(ctx, from - shifted, level, to - from, t, { wave })
    look.glints(ctx, from - shifted, level, to - from, t, { run, deep })
  }
  for (const [from, to] of joined(below)) {
    look.edge(ctx, from - shifted, pool.bottom - 1, to - from, t, { wave, way: -1 })
    look.glints(ctx, from - shifted, pool.bottom - 1, to - from, t, { run, way: -1, deep })
  }
  ctx.restore()
  side(ctx, w, look.tones.skin, pool, view, pool.left, -1, t)
  side(ctx, w, look.tones.skin, pool, view, pool.right, 1, t)
  if (line !== null && line > pool.top && line < pool.bottom)
    openings(w, { ...area, top: line, bottom: line + 1 }, (left, top, right) =>
      seam(ctx, left, right, top, t),
    )
}

/** The wall remembers how high the water has stood: a wet fringe beside the rock. */
export function stains(b, w, { left, right }, y) {
  const view = seen(b)
  if (y + 8 < view.top || y > view.bottom) return
  const pieces = []
  const area = {
    left: Math.max(left, view.left - 8),
    right: Math.min(right, view.right + 8),
    top: y,
    bottom: y + 8,
  }
  if (area.left >= area.right) return
  openings(w, area, (from, top, to, bottom) => {
    if (bottom - top >= 7) pieces.push([from, to])
  })
  for (const [from, to] of joined(pieces))
    for (const [n, long] of [7, 4, 5, 2].entries()) {
      const tone = n ? '#2f7f97' : '#5fb7c6'
      if (from > area.left || from === left) b.d(tone, from, y + n * 2, long, 1)
      if (to < area.right || to === right) b.d(tone, to - long, y + n * 2, long, 1)
    }
}
