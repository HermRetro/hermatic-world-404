import { colOf, rowOf } from '../tiles.js'

/** Light and dark, as the rules see them. What the eye sees is painted elsewhere. */
export function light(w) {
  /** How bright it is at a place, from 0 to 1. Only lamps and fires count, not the sky. */
  w.lit = (x, y, hot = false) => {
    let best = 0
    for (const light of w.lights) {
      if (hot && !light.hot) continue
      best = Math.max(best, 1 - Math.hypot(light.x - x, light.y - y) / light.radius)
    }
    return best
  }

  /** Asks everything awake for its light. */
  w.kindle = () => {
    w.lights.length = 0
    for (const it of w.among.light) {
      const light = w.here(it, false) && it.kind.light(it, w)
      // A lamp in a place she has not found shines for nobody yet.
      if (!light || w.covered(it)) continue
      // What sits on a lamp takes its share of the light. See `parts/creatures/flock.js`.
      for (const one of [light].flat())
        w.lights.push(it.cover ? { ...one, radius: one.radius * (1 - it.cover) } : one)
    }
    for (const light of w.gear.lights()) w.lights.push(light)
  }
}

// Night falls and lifts while she walks from room to room, not at the door.
export function dusk(w, h, dt) {
  const land = w.plane.landAt(h.x, h.y - 10)
  let dark = 0
  if (land) {
    const { owner, cols } = land.sheet
    const room = land.def.rooms[owner[(rowOf(h.y - 10) - land.row0) * cols + colOf(h.x) - land.col0]]
    const depth = room?.dark ?? land.def.dark ?? 0
    dark = typeof depth === 'function' ? depth(w, h) : depth
  }
  const step = dt * 0.9
  w.dark += Math.max(-step, Math.min(step, dark - w.dark))
}
