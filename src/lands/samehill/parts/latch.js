/** The `when` of a hatch that is bolted on its lower side: whoever comes up under it lets it down for good. */
export const boltedBelow = (sets) => (w, it) => {
  if (w.on(it.land, sets)) return true
  const h = w.hero
  const under = h && Math.abs(h.x - it.x) < it.w / 2 + 8 && h.y > it.y && h.y - 44 < it.y
  if (under) w.set(it.land, sets, true, true)
  return !!under
}

/** The `when` of a door that opens for whoever stands on its right, and for whoever has a reason outside. */
export const fromInside = (sets, reasons) => (w, it) => {
  if (w.on(it.land, sets)) return true
  const h = w.hero
  const inside = h && h.x > it.x + 6 && h.x < it.x + 40 && Math.abs(h.y - it.y) < 20
  if (!inside && !reasons.some((name) => w.on(it.land, name))) return false
  w.set(it.land, sets, true, true)
  return true
}
