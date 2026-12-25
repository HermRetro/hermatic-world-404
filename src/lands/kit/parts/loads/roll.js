import { clamp } from '@hermretro/hermatic-engine/core/math'
import { wayOf } from '../../keys.js'
import { sense } from '../../sense.js'
import { footOf } from '../../boxes.js'

/** What is round starts to roll when she walks into it. */
export function roll(it, w, dt) {
  const h = w.hero
  if (!h.against || !h.ground || h.ground === it || sense(h) !== sense(it)) return
  if (Math.abs(h.y - footOf(it)) > it.h - 4) return
  const ahead = (it.x - h.x) * h.against
  if (ahead > 0 && ahead < it.w / 2 + 11 && it.vx * h.against < 150) it.vx += h.against * 700 * dt
}

/** She stands on something round: it rolls the way she walks, and she stays on top of it. */
export function balance(it, w, h, input, dt) {
  const ridden = h.ground === it
  if (!ridden) {
    // Jumping off she keeps its speed.
    if (it.ridden && !h.ground && h.leapt === it) h.vx = it.vx
    it.ridden = false
    return
  }
  it.ridden = true
  const way = wayOf(input)
  if (way) it.vx += clamp(way * it.kind.pace - it.vx, -420 * dt, 420 * dt)
  h.vx = clamp((it.x - h.x) * 8, -70, 70)
}
