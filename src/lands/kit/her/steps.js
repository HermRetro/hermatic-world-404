import { speed as fastest } from '@hermretro/hermatic-engine/physics/collision'
import { clamp } from '@hermretro/hermatic-engine/core/math'
import { pace, strides } from '../../../character/movement.js'

// Her feet on the ground, for the eye and for the ear: which drawing of her run it is, and when a foot comes down.

export const fast = 120
export const onIce = (w, h) => w?.grip?.(h) < 0.6
// In these drawings of her run a foot comes down.
const falls = [2, 6]
// Slower than this her legs never go.
const slowest = 0.4

export function steps() {
  let running = 0
  let slipping = 0
  let way = 0

  const falling = (before) =>
    falls.some((n) => Math.floor((way - n) / strides) > Math.floor((before - n) / strides))

  return {
    /** What her feet do since the last picture, and whether she stops out of a run. */
    watch(h, was, dt) {
      const speed = Math.abs(h.vx)
      const straight = h.dir === was.dir
      const stops = h.ground && was.ground && !h.against && straight && !(h.swimming || h.low)
      const brake = stops && Math.abs(was.vx) > fast && speed < fast && running > 0.3
      const slips = h.ground && speed > 20 && (speed < Math.abs(was.vx) - 0.1 || h.vx * h.dir < 0)
      slipping = slips ? slipping + dt : 0
      running = speed > fast && straight ? running + dt : 0
      const moving = !!h.ground && speed > 1
      const before = way
      if (moving) way += dt * pace * clamp(speed / fastest, slowest, 1)
      else if (h.ground) way = 0
      return { brake, slipping: slipping > 0.05, moving, planted: moving && falling(before) }
    },
    /** Which drawing of her run it is. */
    get stride() {
      return Math.floor(way) % strides
    },
  }
}
