import { ring } from '../../ring.js'

const near = { x: 260, y: 150 }

/**
 * Something is finished, and that looks the same everywhere: the thing has changed for good, one ring goes
 * out from it, and the animals near it look up once.
 *
 *     if (all) done(w, it)
 *
 * The thing itself has to look different from now on: paint it by `w.kept(it)`. Calling this twice is
 * harmless, the second time says false and nothing happens.
 *
 * - `sets` a signal kept for good, by itself the `sets` of the thing
 * - `x`, `y` where the ring begins, by itself its middle
 */
export function done(w, it, { x = it.x, y = it.y - it.h / 2, sets = it.sets } = {}) {
  if (w.kept(it)) return false
  w.keep(it)
  if (sets) w.set(it.land, sets, true, true)
  ring(w, it.land, x, y)
  w.noise('done-mend', x, y)
  for (const other of w.awake)
    if (other !== it && Math.abs(other.x - x) < near.x && Math.abs(other.y - y) < near.y)
      other.kind.regard?.(other, w, x)
  w.event ??= 'mend'
  return true
}
