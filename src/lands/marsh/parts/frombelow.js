const reach = 44

/**
 * The `when` of a lid that only gives to somebody pushing from below: it answers yes once she is right under
 * it, and from then on for good. `sets` is the signal it keeps.
 */
export const fromBelow = (sets) => (w, it) => {
  if (w.on(it.land, sets)) return true
  const h = w.hero
  const under = h && Math.abs(h.x - it.x) < it.w / 2 && h.y > it.y && h.y - reach < it.y
  if (under) w.set(it.land, sets, true, true)
  return !!under
}
