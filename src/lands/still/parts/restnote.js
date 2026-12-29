import { R, rim, ink, light } from '../look/tones.js'

// Brass in the stonework rings for a little longer than a jump. The
// tower waits for the tone to die. A second touch cuts it short.
export function sustain(it, w) {
  const { state } = it.land
  const held = state.sustain
  if (held?.by === it && held.until > w.time) {
    state.sustain = null
    w.noise('tap', it.x, it.y)
    return
  }
  state.sustain = { by: it, until: w.time + 2.4 }
  w.noise('glass-tap', it.x, it.y - 12)
}

export function ringing(land, w) {
  return land.state.sustain?.until > w.time
}

// Three bars die away on the surface that sounded.
export function inlay(it, b, w, x, y) {
  if (!ringing(it.land, w) || it.land.state.sustain.by !== it) return
  const left = it.land.state.sustain.until - w.time
  for (const u of [-6, 0, 6]) {
    const high = R(((u ? 5 : 9) * left) / 2.4)
    b.d(ink, x + u - 2, y - high - 1, 5, high + 2)
    b.d(u ? light : rim, x + u - 1, y - high, 3, high + 1)
  }
}
