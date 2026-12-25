import { ink, peach } from '../../../../art/brush.js'

// Rings for the eye. Whatever is said with sound in this world is also said with one of these.

const R = Math.round

/** A circle of whole pixels with a dark edge, so that it can be read on rock and on sky. */
export function circle({ d }, x, y, radius, color = peach) {
  const dots = R(radius * 6)
  for (const [away, tone] of [
    [1, ink],
    [0, color],
  ])
    for (let i = 0; i < dots; i++) {
      const a = (i / dots) * 2 * Math.PI
      d(tone, R(x + (radius + away) * Math.cos(a)), R(y + (radius + away) * Math.sin(a)))
    }
}

/** How large a ring is at `u`, its age from 0 to 1. Without motion it stands still at two thirds. */
export const grown = (w, u, from, to) => from + (to - from) * (w.reduced ? 0.66 : 1 - (1 - u) ** 2)

const wave = {
  layer: 5,
  start(it, w) {
    it.born = w.time
  },
  step(it, w) {
    if (w.time - it.born > it.lasts) w.remove(it)
  },
  near(it, b, w) {
    const u = (w.time - it.born) / it.lasts
    if (u >= 1) return
    b.ctx.globalAlpha = 1 - u ** 3
    circle(b, R(it.x), R(it.y), grown(w, u, it.from, it.to), it.color)
    b.ctx.globalAlpha = 1
  },
}
/** One ring that goes out from a place and is gone. */
export const ring = (w, land, x, y, { from = 5, to = 46, lasts = 0.9, color = peach } = {}) =>
  w.add(land, { kind: wave, x, y, w: 1, h: 1, from, to, lasts, color })

// Low notes low, high notes high, eleven pixels apart, so that a tune is a picture of itself.
const rung = 11
/**
 * A note, heard and seen: it calls out `note-1` (low) to `note-5` (high) and shows a small ring at one of
 * five heights over the thing.
 */
export function note(w, it, height, { range = 260, color = peach } = {}) {
  if (!(height >= 1 && height <= 5)) throw Error(it.id + ' has no note ' + height + ', only 1 to 5')
  const y = it.y - it.h - 2 - rung * (height - 1)
  w.call('note-' + height, it.x, y, it, range)
  return ring(w, it.land, it.x, y, { from: 2, to: 7, lasts: 0.8, color })
}
