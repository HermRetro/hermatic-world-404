import { clamp } from '@hermretro/hermatic-engine/core/math'
import { sense } from '../kit/body.js'
import { air, colOf, rowOf } from '../kit/tiles.js'

// What reaches her ears: how far away it is, on which side, and through how much rock.
const usual = 460
const grain = 12

const earOf = (h) => h.y - sense(h) * (h.low ? 14 : 27)

/** How much ground lies between her and a place, from 0 to 1. About five squares are all of it. */
export function wallBetween(w, h, x, y) {
  if (!w.plane.landAt(h.x, h.y - 8)) return 0
  const ear = earOf(h)
  const steps = Math.floor(Math.hypot(x - h.x, y - ear) / grain)
  let rock = 0
  // What stands on the ground or hangs from the roof is not inside it.
  for (let i = 1; i < steps - 1; i++) {
    const u = i / steps
    const v = Math.round(ear + (y - ear) * u)
    if (w.plane.filled(Math.round(h.x + (x - h.x) * u), v, v + 1)) rock++
  }
  return Math.min(1, (rock * grain) / 80)
}

/**
 * How a noise arrives, or null when it is too far away. Sitting still she
 * hears farther, and through walls.
 */
export function arrive(w, h, { x = h.x, y = h.y, range = usual, volume = 1, depth = 0 }) {
  const reach = range * (1 + 0.5 * w.quiet)
  const dx = x - h.x
  const dy = y - 8 - earOf(h)
  const far = Math.hypot(dx, dy) / reach
  if (!(far < 1)) return null
  const wall = depth ? 0 : wallBetween(w, h, x, y - 8)
  const muffled = wall * (1 - 0.55 * w.quiet)
  // Two ears cannot tell up from down, but what lies below sounds a little darker.
  const height = clamp(dy / 400, -0.5, 1)
  return {
    gain: clamp(volume, 0, 1.5) * (1 - far) ** 1.4 * (1 - 0.68 * muffled) * (1 - 0.55 * depth),
    pan: clamp(dx / 330, -0.88, 0.88) * (1 - 0.3 * depth),
    cutoff:
      15500 * 0.3 ** far * 0.05 ** muffled * 0.05 ** depth * 0.7 ** height * (h.swimming ? 0.09 : 1),
  }
}

/** The room around her: how large it is, how much sky it has and whether it rings. */
export function roomAround(w, h) {
  const { plane } = w
  if (!plane.landAt(h.x, h.y - 8)) return { size: 0, sky: 1, tail: 0 }
  const x = Math.round(h.x)
  const y = Math.round(earOf(h))
  const s = sense(h)
  const free = (dx, dy, most) => {
    for (let n = 1; n <= most; n++) {
      const v = y + n * 16 * dy
      if (plane.filled(x + n * 16 * dx, v, v + 1)) return n
    }
    return most
  }
  const wide = free(-1, 0, 24) + free(1, 0, 24)
  const high = free(0, -s, 20)
  let sky = 0
  for (const n of [0, 4, 8]) if (n < high && plane.bitsAt(colOf(x), rowOf(y - s * n * 16)) & air) sky++
  sky /= 3
  const size = clamp((wide / 48) * 0.55 + (high / 20) * 0.45, 0, 1)
  return { size, sky, tail: (0.1 + 0.42 * size) * (1 - 0.85 * sky) }
}
