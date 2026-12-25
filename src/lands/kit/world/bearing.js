import { sense } from '../body.js'
import { gripAt } from '../boxes.js'
import { lightens } from '../parts/loads/side.js'

const rough = { grip: 1, slide: 0 }

/** How well her feet hold. */
export function bearing(w) {
  // The thing she stands on knows, then the land, which may also say how fast its slopes carry her off.
  function under(h) {
    const own = h.ground?.grip ?? h.ground?.kind?.grip
    if (own !== undefined) return { grip: own, slide: 0 }
    return gripAt(w, h.x, h.y - 8 * sense(h)) ?? rough
  }
  /** From 0 on glass to 1. */
  w.grip = (h) => under(h).grip
  /** The speed in px/s at which slopes carry her down by themselves. */
  w.slide = (h) => under(h).slide
}

// What belongs to the other side pulls her up exactly as hard as she pulls down.
function weightOf(w, h) {
  if (lightens(w, h)) return 0
  return Math.min(w.gear.weight(h), h.hold?.weight ?? 1) + (w.carried?.weight ?? 0)
}

/** Lets her answer `h.weight()`: 1, less where something bears her up, and more with a load on her head. */
export function weighted(w, h) {
  if (!h.weight) Object.defineProperty(h, 'weight', { value: () => weightOf(w, h) })
}
