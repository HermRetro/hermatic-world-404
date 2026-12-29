import { clamp } from '@hermretro/hermatic-engine/core/math'
import { defaultMovement } from '@hermretro/hermatic-engine/physics/collision'
import { landingBelow, onCeiling } from './walk.js'

const jumpHeight = defaultMovement.jumpSpeed ** 2 / (2 * defaultMovement.gravity)

// Exact two-stage damping for a target moving between two samples. A
// constant walk has the same lag at 30, 60 and 120 Hz. Neither stage
// overshoots a stop, and a change of coordinates moves both together.
export function follower(rate) {
  let position = 0
  let lead = 0
  let previous = 0
  function translate(by) {
    position += by
    lead += by
    previous += by
  }
  function follow(target, dt, reset = false) {
    if (reset) position = lead = previous = target
    if (dt <= 0 || reset) return position
    const step = rate * dt
    const decay = Math.exp(-step)
    const offset = (target - previous) / step
    const start = lead - previous + offset
    position = target - 2 * offset + decay * (position - previous + 2 * offset + step * start)
    lead = target - offset + decay * start
    previous = target
    return position
  }
  const settled = () => Math.abs(position - previous) < 1e-7 && Math.abs(lead - previous) < 1e-7
  return { follow, translate, settled }
}

// A small jump on the same road leaves the horizon alone. In a shaft
// look towards the next branch during takeoff. During a fall, look a
// fraction of a second ahead, stopping at the first support underfoot.
export function gaze(g) {
  const { hero: h, climb } = g
  if (h.ground || g.cable || g.trip) return h.lastFloor
  const sign = onCeiling(g) ? -1 : 1
  const rise = (h.lastFloor - h.y) * sign
  const lift = climb ? Math.max(0, rise - 14) * 0.56 : Math.max(0, rise - jumpHeight)
  let aim = h.lastFloor - sign * lift
  const lead = Math.max(0, h.vy * sign) * 0.143
  if (lead > 0 && lead > rise - lift) {
    const distance = Math.min(lead, landingBelow(g, sign))
    aim = h.y + sign * distance
  }
  return climb ? clamp(aim, climb.cap.top, climb.bottom.y) : aim
}
