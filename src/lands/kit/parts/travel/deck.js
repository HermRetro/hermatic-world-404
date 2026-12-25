import { ink } from '../../../../art/brush.js'
import { fits, stature } from '../../body.js'
import { standBy } from '../rides/motion.js'
import { wood } from '../rides/art.js'
import { footAt } from '../rides/path.js'

// The boards of a stop. On level ground they lie on it. Where it falls away they are a floor of their own,
// on legs that reach down to it.
const level = 2
const deep = 60

/** Looks at the ground under a stop, from `from` to `to` pixels beside it, towards its side. */
export function lay(it, w, from, to) {
  const [left, right] = it.side > 0 ? [it.x + from, it.x + to] : [it.x - to, it.x - from]
  const legs = []
  let uneven = false
  for (let x = left + 6; x <= right - 6; x += (right - left - 12) / 4) {
    const floor = footAt(w, Math.round(x), it.y, deep)
    uneven ||= floor === null || floor > it.y + level
    // Over a drop too deep for a leg the boards are carried by the others.
    if (floor !== null) legs.push({ x: Math.round(x), to: Math.max(floor, it.y + 6) })
  }
  it.deck = { left, right, legs, uneven }
}

/** She stands on the boards themselves only where the ground does not carry her. */
export const boardsOf = (it) =>
  it.deck?.uneven && {
    left: Math.round(it.deck.left),
    right: Math.round(it.deck.right),
    top: Math.round(it.y),
    bottom: Math.round(it.y) + 4,
    ledge: true,
  }

/** The legs, before the boards are drawn over their upper ends. */
export function standOn(b, it) {
  if (!it.deck.uneven) return
  for (const { x, to } of it.deck.legs) {
    b.d(ink, x - 3, it.y + 5, 7, to - it.y - 4)
    b.d(wood.dark, x - 2, it.y + 5, 5, to - it.y - 5)
    b.d(wood.face, x - 2, it.y + 5, 2, to - it.y - 5)
  }
}

/** Where she gets out at a stop: on its boards, or on the ground beside the car. */
export function wayOut(car, w, h, place) {
  const y = car.line.ys[0]
  const { deck } = place
  if (deck?.uneven)
    for (const dx of car.art.beside(place)) {
      const x = Math.round(car.x + dx)
      if (x > deck.left + 4 && x < deck.right - 4 && fits(w, h, x, place.y, stature))
        return { x, y: place.y }
    }
  return standBy(w, h, car.x, y, car.art.beside(place)) ?? { x: Math.round(car.x), y }
}
