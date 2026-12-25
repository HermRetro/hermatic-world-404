// Floors that bend and ropes that things hang up, the way they are when nobody is on them. The explorer asks
// about them thousands of times, so they stand still for it. What gives way under her says with `borne(it, x, w)`
// how high it is where she stands on it alone.

/** Stand-ins for every such thing of a land, whose signals are set and which has come to rest. */
export function bentOf(w, land) {
  const list = []
  for (const it of land.things) {
    const { floor, rope, borne = floor } = it.kind
    if ((!floor && !rope) || !w.here(it)) continue
    const left = Math.floor(it.x - it.w / 2)
    const heights =
      floor && Array.from({ length: Math.ceil(it.w) + 1 }, (_, n) => borne(it, left + n, w))
    const stretch = rope?.(it, w)
    const known = heights ? heights.filter((y) => y !== null && y !== undefined) : []
    if (!known.length && !stretch) continue
    const kind = {
      floorAt: it.kind.floorAt,
      floor: known.length ? (_, x) => heights[Math.floor(x) - left] ?? null : null,
      rope: stretch ? () => stretch : null,
    }
    const box = stretch
      ? { left: stretch[0] - 8, right: stretch[0] + 8, top: stretch[1], bottom: stretch[2] }
      : { left, right: left + it.w, top: Math.min(...known), bottom: Math.max(...known) + 1 }
    list.push({ ...it, kind, box, like: it })
  }
  return list
}
