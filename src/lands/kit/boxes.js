import { floorsAt } from './floors.js'
import { sense } from './sense.js'

// What stands on one page only is not there for whoever is on the other.
export const away = (b, old) => b.era && (b.era === 'then') !== !!old

// Crates, lifts, stones and loose squares are plain boxes.
export function boxFits(w, self, left, top, right, bottom) {
  const old = self?.era === 'then'
  for (let x = left; ; x = Math.min(x + 6, right - 1)) {
    if (w.plane.filled(x, top, bottom, old)) return false
    if (x === right - 1) break
  }
  for (const b of w.boxes) {
    if (b.thing === self || b.ledge || away(b, old)) continue
    if (b.left < right && b.right > left && b.top < bottom && b.bottom > top) return false
  }
  return true
}

/** The part of a box inside a window `[left, top, right, bottom]`, or null. */
export function cut(box, [left, top, right, bottom]) {
  if (box.right <= left || box.left >= right || box.bottom <= top || box.top >= bottom) return null
  const part = {
    ...box,
    left: Math.max(box.left, left),
    top: Math.max(box.top, top),
    right: Math.min(box.right, right),
    bottom: Math.min(box.bottom, bottom),
  }
  // Boards that lie above the window have no surface in it.
  if (box.ledge && part.top !== box.top) return null
  return part
}

/** The height of the edge a body stands on: its lower one, or its upper one if it has been turned over. */
export const footOf = (it) => (sense(it) > 0 ? it.y : it.y - it.h)

/**
 * How the ground holds whoever stands at a place, as its land says with `grip(x, y, w, land)`: `grip`
 * from 0 (glass) to 1, and `slide`, the speed in px/s at which slopes carry everything down. Null where
 * the land says nothing.
 */
export function gripAt(w, x, y) {
  const land = w.plane.landAt(x, y)
  const answer = land?.def.grip?.(x, y, w, land)
  if (answer === undefined || answer === null) return null
  return typeof answer === 'number' ? { grip: answer, slide: 0 } : { grip: 1, slide: 0, ...answer }
}

// Boards, ledges and curved floors hold only what comes down on them, and never what was turned over,
// which has floors of its own.
function holds(w, it, wide, old) {
  const foot = footOf(it)
  const s = sense(it)
  for (const one of floorsAt(w, it.x, old, s > 0 ? 'top' : 'under'))
    if (one.thing !== it && one.y === foot) return true
  if (s < 0) return false
  for (const x of [it.x - wide + 1, it.x, it.x + wide - 1]) if (w.plane.boards(x, foot, old)) return true
  return w.boxes.some(
    (b) => b.ledge && !away(b, old) && b.top === foot && b.left < it.x + wide && b.right > it.x - wide,
  )
}

/**
 * Moves a box a whole number of pixels, stopping at ground and other boxes. What has been turned over
 * comes down upwards. Fractions are kept on the box until they add up.
 */
export function shove(w, it, dx, dy) {
  it.restX = (it.restX ?? 0) + dx
  it.restY = (it.restY ?? 0) + dy
  let hitX = false
  let hitY = false
  const wide = it.w / 2
  const old = it.era === 'then'
  for (let n = Math.round(it.restX); n; n -= Math.sign(n)) {
    const x = it.x + Math.sign(n)
    if (!boxFits(w, it, x - wide, it.y - it.h, x + wide, it.y)) {
      it.restX = 0
      hitX = true
      break
    }
    it.x = x
    it.restX -= Math.sign(n)
  }
  for (let n = Math.round(it.restY); n; n -= Math.sign(n)) {
    const y = it.y + Math.sign(n)
    const held = n * sense(it) > 0 && holds(w, it, wide, old)
    if (held || !boxFits(w, it, it.x - wide, y - it.h, it.x + wide, y)) {
      it.restY = 0
      hitY = true
      break
    }
    it.y = y
    it.restY -= Math.sign(n)
  }
  return { hitX, hitY }
}
