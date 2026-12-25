import { sense } from '../body.js'

/** How well her feet hold, and how much she weighs on whatever carries her. */
export function bearing(w) {
  // The thing she stands on knows, then the land, which may also say how fast its slopes carry her off, as
  // `{ grip, slide }`.
  const gripAt = (h) => {
    const own = h.ground?.grip ?? h.ground?.kind?.grip
    if (own !== undefined) return own
    const land = w.landOf(h.x, h.y - 8 * sense(h))
    return land?.def.grip?.(h.x, h.y, w, land) ?? 1
  }
  w.grip = (h) => {
    const found = gripAt(h)
    return typeof found === 'object' ? (found.grip ?? 1) : found
  }
  w.slide = (h) => gripAt(h).slide ?? 0

  // What belongs to the other side pulls her up exactly as hard as she pulls down.
  const lifts = (it, h) => !!it?.turned !== !!h.turned

  function weightOf(h) {
    const { carried } = w
    if (carried && lifts(carried, h)) return 0
    return Math.min(w.gear.weight(h), h.hold?.weight ?? 1) + (carried?.weight ?? 0)
  }

  /** Lets her answer `h.weight()`: 1, less where something bears her up, and more with a load on her head. */
  w.burden = (h) => {
    if (!h.weight) Object.defineProperty(h, 'weight', { value: () => weightOf(h) })
  }
}
