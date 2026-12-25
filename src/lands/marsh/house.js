// The house over the Still Water. It is a page of its own: until somebody has knocked, the air there is empty
// and only the water knows better.
const [c0, r0, c1, r1] = [88, 6, 110, 27]
const size = 16

/** Which page shows at a place. */
export function page(x, y, w, land) {
  if (!land.kept.house) return 'now'
  const col = (x - land.left) / size
  const row = (y - land.top) / size
  return col >= c0 && col < c1 + 1 && row >= r0 && row < r1 + 1 ? 'house' : 'now'
}

/** What the save keeps of it. */
export const fresh = { house: false }

/** It stays from the moment `marsh/house` is on. Whoever is in the way is lifted out of its walls. */
export function step(land, w) {
  if (!land.kept.house && w.on(land, 'house')) w.change(land, { house: true }, { if: 'lift' })
}
