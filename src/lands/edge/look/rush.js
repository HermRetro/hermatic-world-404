import { air, colOf, rowOf } from '../../kit/tiles.js'

// Whoever falls here falls for a long time, and boards, ledges and edges of rock go past her faster than eyes
// like it. So the White comes closer while she falls: it takes the difference out of whatever rushes past, and
// leaves again as soon as she has ground under her or air that carries her.
const [slow, fast] = [330, 460]
const most = 0.8
const white = '#f1ddd8'

const clamp = (v) => Math.max(0, Math.min(1, v))

/** How close it is, 0 to 1. Winding back goes faster than any fall. */
export function rushing(land, w, dt) {
  const { state } = land
  const h = w.hero
  // It does not get into the caves, and nobody falls far there.
  const open = w.plane.bitsAt(colOf(h.x), rowOf(h.y - 10)) & air
  const goal = w.rewinding ? 1 : h.ground || !open ? 0 : clamp((h.vy - slow) / (fast - slow))
  const now = state.rush ?? 0
  state.rush = goal > now ? Math.min(goal, now + dt * 4) : Math.max(goal, now - dt * 1.6)
}

/** Over the rock and all that is behind it, but not over her, nor over anything she could reach for. */
export function closer(ctx, { ox, oy, W, H, land }) {
  if (!(land.state.rush > 0.02)) return
  ctx.save()
  ctx.globalAlpha = most * land.state.rush
  ctx.fillStyle = white
  ctx.fillRect(ox, oy, W, H)
  ctx.restore()
}
