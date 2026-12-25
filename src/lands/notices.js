// What she has seen standing somewhere and did not take along. Her map says it for her long after she has
// gone on, also while the land around it is not here. It is kept among the rooms she has seen, as
// `left@x,y`: what it is to her and where it belongs.
const sorts = ['fire', 'stop', 'left', 'bar']
const sight = { x: 300, y: 165 }

const inSight = (w, it) => {
  if (Math.abs(it.x - w.hero.x) > sight.x || Math.abs(it.y - w.hero.y) > sight.y) return false
  if (!w.here(it) || w.covered(it)) return false
  return w.dark < 0.5 || w.lit(it.x, it.y - 8) > 0
}

/**
 * Looks round once. A kind says with `mark(it, w)` what of it belongs on the map right now: 'fire' where she
 * can rest, 'stop' where something can be called, 'left' for a loose square or whatever is still shut,
 * 'bar' where the road itself is, or null for nothing.
 */
export function notice(w) {
  for (const it of w.awake) {
    if (!it.kind.mark || !inSight(w, it)) continue
    const mark = it.kind.mark(it, w)
    const place = '@' + Math.round(it.homeX) + ',' + Math.round(it.homeY)
    for (const sort of sorts)
      if (sort === mark) w.seen.add(sort + place)
      else w.seen.delete(sort + place)
  }
}

/** Everything noticed so far, as `{ sort, x, y }`. */
export function* noticed(w) {
  for (const key of w.seen) {
    const [sort, place] = key.split('@')
    if (!place || !sorts.includes(sort)) continue
    const [x, y] = place.split(',').map(Number)
    if (Number.isFinite(x) && Number.isFinite(y)) yield { sort, x, y }
  }
}
