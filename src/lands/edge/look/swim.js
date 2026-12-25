import { brush } from '../../../art/brush.js'
import { drawRay } from './ray.js'

// It goes. Once, after the island needs nobody any more, somebody very large swims round everything there is:
// below, behind, and last of all between her and whoever is looking.
const smooth = (u) => u * u * (3 - 2 * u)
const between = (t, from, to) => (t - from) / (to - from)
/** Comes in and goes out softly, `soft` seconds each. */
const veil = (t, from, to, soft) => Math.max(0, Math.min(1, (t - from) / soft, (to - t) / soft))

/** When it can be seen where, in seconds since it let go. The last is in front of the picture. */
const under = [5, 19]
const over = [21, 34]
export const before = [36, 44]
export const ends = before[1]

/** What swims behind the land. */
export function swimBehind(ctx, { ox, oy, W, H, land, w, t }) {
  const s = land.state.swim
  if (s === undefined || s > over[1]) return
  const b = brush(ctx)
  const view = { ox, W }
  if (s > under[0] && s < under[1]) {
    const u = w.reduced ? 0.5 : between(s, ...under)
    ctx.globalAlpha = veil(s, ...under, 1.6)
    // In passing it looks at her, and goes on.
    const open = smooth(veil(s, under[0] + 4, under[1] - 3, 1.2))
    const x = ox + W + 380 - u * (W + 760)
    const y = oy + H * 0.62 + (w.reduced ? 0 : 10 * Math.sin(s * 0.8))
    drawRay(b, Math.round(x), Math.round(y), 330, {
      t,
      view,
      open,
      way: -1,
      beat: 9,
      body: 0.62,
      known: true,
      look: [Math.max(-1, Math.min(1, u * 3 - 1.5)), -0.8],
    })
  }
  if (s > over[0] && s < over[1]) {
    const u = w.reduced ? 0.5 : between(s, ...over)
    ctx.globalAlpha = veil(s, ...over, 1.6)
    const x = ox - 190 + u * (W + 380)
    const y = oy + H * 0.2 - 26 * Math.sin(u * Math.PI)
    drawRay(b, Math.round(x), Math.round(y), 150, { t, view, way: 1, beat: 6, body: 0.55, known: true })
  }
  ctx.globalAlpha = 1
}

/** And what swims before it: for a while everything is pale, and five lamps go by. */
export function swimBefore(ctx, { ox, oy, W, H, land, w, t }) {
  const s = land.state.swim
  if (s === undefined || s < before[0] || s > before[1]) return
  const u = w.reduced ? 0.5 : between(s, ...before)
  ctx.globalAlpha = 0.94 * veil(s, ...before, w.reduced ? 2 : 0.6)
  const half = 1000
  const x = ox + W + half - u * (W + 2 * half)
  drawRay(brush(ctx), Math.round(x), Math.round(oy + H * 0.16), half, {
    t,
    view: { ox, W },
    way: -1,
    beat: 16,
    body: 0.74,
    tone: '#f1d8d0',
    known: true,
    glow: 0.5,
  })
  ctx.globalAlpha = 1
}
