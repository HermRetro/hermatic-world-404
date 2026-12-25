import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import { brush, ink, rose, peach } from '../../../../art/brush.js'

// Small things that are wrong with the page, for ordinary places: one on a screen
// at most, and whole places around it. Each is quiet, stays where it is, keeps to
// clean square edges and does the same thing on every visit, so nobody takes it
// for a mistake of the game. Those that can be mended take `sets` (a signal kept
// for good) and stay mended.
const R = Math.round
export const clamp = (n, a, b) => Math.max(a, Math.min(b, n))
export const make = (kind, usual) => (own) => ({ kind, ...usual, ...own })

export const away = (it, w) => Math.hypot(w.hero.x - it.x, w.hero.y - 17 - (it.y - it.h / 2))
// What hangs on a wall can be reached from the floor below it.
export const inside = (it, h, more = 0) =>
  Math.abs(h.x - it.x) < it.w / 2 + more && h.y > it.y - it.h && h.y - 30 < it.y

export function mend(it, w, sound = 'square') {
  w.keep(it)
  if (it.sets) w.set(it.land, it.sets, true, true)
  w.noise(sound, it.x, it.y - it.h / 2)
  w.event ??= 'mend'
}

// A drawing made once. `paint(b)` works in its own pixels from the upper left corner.
export function plate(w, h, paint) {
  let image = null
  return () => {
    if (image) return image
    image = canvas(w, h)
    paint(brush(image.getContext('2d'), 71))
    return image
  }
}

// The painted ground near a height.
export function groundAt(w, x, y) {
  for (let v = R(y) - 10; v < y + 16; v++)
    if (w.plane.filled(R(x), v, v + 1) || w.plane.boards(R(x), v)) return v
  return null
}

export function frame(d, x, y, w, h) {
  d(ink, x - 4, y - 4, w + 8, h + 8)
  d('#6d3945', x - 3, y - 3, w + 6, h + 6)
  d(rose, x - 3, y - 3, w + 6, 1)
  d(rose, x - 3, y - 3, 1, h + 6)
  d(peach, x - 1, y - 3, R(w / 3), 1)
  d(ink, x - 1, y - 1, w + 2, h + 2)
}

// The nail and the string it hangs from.
export function nail(b, x, top, half) {
  b.line('#694459', x - half, top, x, top - 7)
  b.line('#694459', x + half, top, x, top - 7)
  b.d(ink, x - 1, top - 9, 3, 3)
  b.d(peach, x, top - 8, 1, 1)
}
