import { clamp, ease, lerp } from '@hermretro/hermatic-engine/core/math'
import { berth } from '../../travel.js'

// One record per visit, independent of game state and save data. Interpolate
// the last painted feet, not the center of the prompt or the new physics body.
const visits = new WeakMap()
const stride = 0.32

export function boarding(away, time, reduced) {
  const { hero, ride, zone } = away
  if (zone.ride !== 'boat') return
  const sailing = ride === 'boat'
  const mooring = berth(zone, hero.x)
  const targetX = sailing ? hero.x : mooring
  const targetY = sailing ? hero.y : zone.ground(hero.x < 720 ? 394 : 1036) - 6
  let frame = visits.get(away)
  if (
    !frame ||
    (reduced && (frame.sailing !== sailing || frame.start !== -Infinity)) ||
    time < frame.time ||
    Math.abs(frame.x - hero.x) > 150
  ) {
    frame = { sailing, start: -Infinity, dir: sailing ? hero.dir : hero.x < 720 ? 1 : -1 }
    visits.set(away, frame)
  } else if (frame.sailing !== sailing) {
    frame.start = time
    frame.sailing = sailing
    frame.fromX = frame.x
    frame.fromY = frame.y
    frame.hullX = frame.boatX
    frame.hullY = frame.boatY
    frame.wakeX = frame.boatX
    frame.impacted = false
  }
  frame.time = time
  const elapsed = time - frame.start
  const u = clamp(elapsed / stride, 0, 1)
  const step = ease(u)
  frame.stepping = u < 1
  const age = elapsed - (sailing ? stride * 0.85 : 0)
  frame.wake = age >= 0 && age < 0.68 ? age / 0.68 : -1
  if (frame.wake >= 0 && !frame.impacted) {
    frame.wakeX = targetX
    frame.impacted = true
  }
  // The hull sinks under the landing foot, lifts off when the weight leaves,
  // then settles. Keep both the feet and hull on the same spring.
  const dip = frame.wake < 0 ? 0 : (sailing ? 5 : -3) * Math.sin(age * 18) * Math.exp(-age * 4.7)
  frame.boatX = frame.stepping ? lerp(frame.hullX, targetX, step) : targetX
  frame.boatY = (frame.stepping ? lerp(frame.hullY, targetY, step) : targetY) + dip
  if (sailing) frame.dir = hero.dir
  frame.x = frame.stepping ? lerp(frame.fromX, hero.x, step) : hero.x
  const feet = sailing ? frame.boatY : hero.y
  frame.y = frame.stepping ? lerp(frame.fromY, feet, step) - 8 * Math.sin(u * Math.PI) : feet
  return frame
}

// Each side of the ripple travels away from the impact, even if the player
// immediately sails on. Clip to the channel so waves never run onto land.
export function wake({ d }, ox, frame) {
  if (frame.wake < 0) return
  for (const side of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      const u = frame.wake - i * 0.12
      if (u < 0) continue
      const x = frame.wakeX + side * (14 + 50 * u)
      const w = Math.round(11 * (1 - u))
      const left = Math.max(401, Math.round(x - w))
      const right = Math.min(1030, Math.round(x + w))
      if (right <= left) continue
      const y = 239 + Math.round(i * 2 + u * 6)
      d(u > 0.55 ? '#8bbdcc' : '#cff7ec', left - ox, y, right - left)
    }
  }
}
