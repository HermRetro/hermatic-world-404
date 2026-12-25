import { fits, shiftX, shiftY } from '../body.js'
import { together } from './together.js'

/** What rests on what, and how a box takes along whatever stands on it. */
export function moving(w) {
  const alongside = together(w)

  /** How much she weighs with what she carries: one, unless something bears her up. */
  w.herWeight = () => {
    const h = w.hero
    if (!h) return 0
    return h.weight ? h.weight() : 1 + (w.carried?.weight ?? 0)
  }

  /** What rests on a thing: herself, a crate its own weight. */
  w.load = (it) => {
    let sum = w.hero?.ground === it ? w.herWeight() : 0
    for (const other of w.awake) if (other.under === it) sum += (other.weight ?? 1) + w.load(other)
    // Far from her everything sleeps, and still weighs as much.
    for (const other of it.freight ?? [])
      if (other.under && !w.awake.includes(other) && w.rests(other.under, it)) sum += other.weight ?? 1
    return sum
  }

  /** Whether something rests on a thing, or on whatever rests on that. */
  w.rests = (other, it) => {
    for (let at = other; at; at = at.under) if (at === it) return true
    return false
  }

  // Moves the boxes of a thing, and everything piled up on it with them.
  function tow(it, dx, dy) {
    for (const box of w.boxes) {
      if (box.thing !== it) continue
      box.left += dx
      box.right += dx
      box.top += dy
      box.bottom += dy
    }
    for (const other of w.awake) {
      if (other.under !== it) continue
      other.x += dx
      other.y += dy
      tow(other, dx, dy)
    }
  }

  /**
   * Moves a box to a new place and takes along whoever stands on it.
   * Returns false and stays where it was if that would squeeze her. With a list, `[[a, x, y], [b, x, y]]`,
   * all of them go or none does, and rock, loads and other solid things count as well: see `together.js`.
   * Pieces always move that way.
   */
  w.glide = (it, x, y) => {
    if (Array.isArray(it)) return alongside(it)
    if (it.shape) return alongside([[it, x, y]])
    // A ride takes her through rock, so nothing can squeeze her there.
    const h = w.hero?.ride ? null : w.hero
    const dx = Math.round(x) - Math.round(it.x)
    const dy = Math.round(y) - Math.round(it.y)
    const from = [it.x, it.y]
    it.x = x
    it.y = y
    if (!dx && !dy) return true
    const riding = h && w.rests(h.ground, it)
    tow(it, dx, dy)
    if (!h) return true
    if (riding) {
      const own = w.boxes
      w.boxes = own.filter((b) => !w.rests(b.thing, it))
      const before = [h.x, h.y]
      if (dy < 0) shiftY(w, h, dy)
      if (dx) shiftX(w, h, dx)
      if (dy > 0) h.y += dy
      w.boxes = own
      if (!fits(w, h, Math.round(h.x), Math.round(h.y))) {
        ;[h.x, h.y] = before
        return back()
      }
      return true
    }
    if (fits(w, h, Math.round(h.x), Math.round(h.y))) return true
    // She is in the way: move her along, or stop.
    const own = w.boxes
    w.boxes = own.filter((b) => !w.rests(b.thing, it))
    const before = [h.x, h.y]
    if (dx) shiftX(w, h, dx)
    if (dy) shiftY(w, h, dy)
    w.boxes = own
    if (fits(w, h, Math.round(h.x), Math.round(h.y))) return true
    ;[h.x, h.y] = before
    return back()

    function back() {
      ;[it.x, it.y] = from
      tow(it, -dx, -dy)
      return false
    }
  }
}
