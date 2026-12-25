import { hole } from '../../kit/parts/squares/hole.js'
import { squares } from '../../squares/list.js'

// What a small square mends when it is home. Its hole lies where the list of all squares says.

/** The place of a small hole on the road: the middle of its lower edge. */
export const placeOf = (art) => {
  const [, x, y] = squares[art].home
  return { x, y }
}

/** The hole of a square, painted before everything the road paints late with `atop`. */
export function gapOf(art, view = 'dusk', atop = false) {
  const one = hole({ art, view, ...placeOf(art) })
  return atop ? { ...one, kind: { ...one.kind, layer: 1, paint: undefined, atop: one.kind.paint } } : one
}

/**
 * Something that belongs to a small hole. `paint`, `atop`, `over` and `near` get whether its square is home as
 * their fifth argument, `step` as its fourth, and `night(w)` below says how far the evening has come.
 * @param {string} art
 * @param {Record<string, any>} options
 */
export function mend(
  art,
  { id = 'mend-' + art, x, y, w = 80, h = 80, step, start, layer = 0, ...hooks },
) {
  const home = (world) => world.found.has('home:' + art)
  const kind = { layer, start }
  if (step) kind.step = (it, world, dt) => step(it, world, dt, home(world))
  for (const [name, paint] of Object.entries(hooks))
    kind[name] = (it, b, world, t) => paint(it, b, world, t, home(world))
  return { kind, id, x, y, w, h, free: true }
}

/** 0 by day and 1 at night, with half an hour of dusk between them. */
export function night(w) {
  const hour = w.hour()
  return Math.max(0, Math.min(1, (hour > 12 ? hour - 17.5 : 5.5 - hour) * 2))
}
