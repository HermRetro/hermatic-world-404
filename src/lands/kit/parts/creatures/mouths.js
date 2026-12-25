import { entrust, release } from '../loads/load.js'

// Beaks, paws and jaws. What an animal takes is held by it like by a hook on the
// wall: it moves along, she can take it back when she gets near enough, and it
// falls when the animal goes away. Animals only ever take what lies loose or
// what she has on her head, and it always turns up again.

const held = (it) => !!it.land.state.holders?.has(it)

/** Whether something lies about and could be carried off. */
export const loose = (w, other) =>
  other.what !== undefined && !other.gone && !other.broken && other !== w.carried && !held(other)

/** Whether something is light enough for a mouse. */
export const small = (w, other) => loose(w, other) && other.weight <= 0.5

/** Whether something is light enough for a mole or a magpie. */
export const light = (w, other) => loose(w, other) && other.weight <= 1

/** Takes a load. The kind of the animal says with `seat(it, load)` where it holds it; `it.has` is the load. */
export function grab(w, it, other) {
  if (w.carried === other) {
    w.carried = null
    w.hero.carry = false
  }
  entrust(w, other, it)
}

/** Lets go of it, `u` pixels to the side. It falls from there. */
export function drop(w, it, u = 0) {
  const { has } = it
  if (!has) return null
  release(w, has)
  has.gone = false
  has.gently = true
  has.x = Math.round(it.x + u)
  return has
}
