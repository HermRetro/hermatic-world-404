import { clamp, lerp, ease } from '@hermretro/hermatic-engine/core/math'
import { left, right, spawnX } from '../trails/atlas.js'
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

// Where she was moved to a place that looks the same, the picture goes with her, and with it whatever way
// it still had to go.
function along(view, g) {
  const { wild } = g
  if (!wild) return
  if (view.wild === wild) view.x += wild.shifted - view.shifted
  view.wild = wild
  view.shifted = wild.shifted
}

// Whatever just happened somewhere else holds the camera for a moment.
function elsewhere(view, g, dx, dy, weight) {
  const gaze = g.wild?.gaze
  if (!gaze) return false
  view.far = 1600
  view.x = lerp(view.x, gaze.x - dx, weight)
  view.y = lerp(view.y, gaze.y - dy, weight)
  return true
}
// Afterwards it travels back to her instead of jumping.
const back = (view, dt) => (view.far = Math.max(0, (view.far ?? 0) - dt * 900))

// Turned over she stands on the other half of the picture. In the water, where she may turn again at any moment,
// the picture waits for her to get out; then it goes over slowly and evenly.
const turning = 1 / 2.5
const middle = 17
function sideOf(view, h, dt, snap) {
  const goal = h.turned ? 1 : 0
  if (snap || view.side === undefined) view.side = goal
  else if (!h.swimming) view.side += clamp(goal - view.side, -dt * turning, dt * turning)
  return view.side
}

// In the lands the ground lies in every direction, so she stands nearer the
// middle of the view, and the camera waits until she has really left a floor.
export function followLand(view, g, dt, { W, H }, reduce) {
  along(view, g)
  const h = g.hero
  const snap = view.warp !== g.warp || reduce
  const blend = (rate) => (snap ? 1 : 1 - Math.exp(-dt * rate))
  const lead = reduce ? 0 : h.vx * 0.22
  const target = h.x - W / 2 + lead
  // The middle of her body is where it was when she turns over, her feet are not.
  const over = h.turned ? -middle : middle
  const upright = Math.round(H * 0.64) - middle
  const base = Math.round(lerp(upright, Math.round(H * 0.4) + middle, sideOf(view, h, dt, snap)))
  const glance = h.sit > 0.7 ? 34 : h.gazing > 0.4 ? -64 : 0
  const settled = h.ground || h.hold || h.swimming || h.ride
  const level = settled ? h.y : h.lastFloor
  view.warp = g.warp
  if (elsewhere(view, g, W / 2, H / 2, blend(5))) return
  view.x = lerp(view.x, target, blend(7))
  view.y = lerp(view.y, level - over - base + glance, blend(settled ? 6 : 9))
  const slack = back(view, dt)
  view.x = clamp(view.x, h.x - W + 40 - slack, h.x - 40 + slack)
  view.y = clamp(view.y, h.y - H + 46 - slack, h.y - 62 + slack)
}

// Along the old trails the view keeps the line of the ground, `baseline` below its upper edge.
export function follow(view, g, dt, { W: width, H }, reduce, baseline) {
  along(view, g)
  const h = g.hero
  const lead = reduce ? 0 : h.vx * 0.15
  const leftView = g.trail || h.climbing ? left : opening(width) + Math.min(0, h.x - spawnX) * 1.45
  const target = clamp(Math.max(leftView, h.x - width / 2 + lead), left, right - width)
  const snap = view.warp !== g.warp || reduce
  const blend = (rate) => (snap ? 1 : 1 - Math.exp(-dt * rate))
  const sudden = view.warp !== g.warp
  view.warp = g.warp
  if (!sudden && elsewhere(view, g, width / 2, H / 2 - baseline, blend(5))) return
  const slack = sudden ? (view.far = 0) : back(view, dt)
  view.x = clamp(lerp(view.x, target, blend(10)), h.x - width + 26 - slack, h.x - 26 + slack)
  view.y = h.ladderStart
    ? ladderCamera(h, 0, reduce)
    : lerp(view.y, h.lastFloor, blend(h.climbing ? 16 : 11))
  // Keep the landing visible when dropping through a long shaft.
  view.y = Math.max(h.y - 19 - slack, view.y)
}
