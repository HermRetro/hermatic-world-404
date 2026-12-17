import { clamp, lerp, ease } from '@hermretro/hermatic-engine/core/math'
import { left, right, spawnX } from './atlas.js'
export function opening(width) {
  return spawnX - Math.round(Math.min(460, width) * 0.183) - Math.max(0, (width - 460) / 2)
}
// The first two rungs bring her onto the rails and accelerate the camera
// to climb speed. Keep a whole-pixel offset so snapping the camera and
// hero to the world grid cannot make the sprite chatter by one pixel.
export function ladderCamera(h, baseline, reduce) {
  const travel = h.y - h.ladderStart.y
  const t = reduce ? 0 : Math.min(1, Math.abs(travel) / 18)
  const lag = Math.sign(travel) * Math.round(9 * t * (2 - t))
  return h.y - Math.round(baseline) - lag
}

export function ladderX(h, reduce) {
  if (!h.ladderStart || reduce) return h.x
  const t = Math.min(1, Math.abs(h.y - h.ladderStart.y) / 18)
  return lerp(h.ladderStart.x, h.x, ease(t))
}

export function follow(view, g, dt, width, reduce) {
  const h = g.hero
  const lead = reduce ? 0 : h.vx * 0.15
  const leftView = g.trail || h.climbing ? left : opening(width) + Math.min(0, h.x - spawnX) * 1.45
  const target = clamp(Math.max(leftView, h.x - width / 2 + lead), left, right - width)
  const snap = view.warp !== g.warp || reduce
  const blend = (rate) => (snap ? 1 : 1 - Math.exp(-dt * rate))
  view.x = clamp(lerp(view.x, target, blend(10)), h.x - width + 26, h.x - 26)
  view.y = h.ladderStart
    ? ladderCamera(h, 0, reduce)
    : lerp(view.y, h.lastFloor, blend(h.climbing ? 16 : 11))
  // Keep the landing visible when dropping through a long shaft.
  view.y = Math.max(h.y - 19, view.y)
  view.warp = g.warp
}
