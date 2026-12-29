// The stranger's bridge. Eleven stones from the last paving stone to the First Island, two squares apart; it is
// hung from the far end towards here. `[column, row, wide]`, the nearest to the road first.
export const places = [
  [100, 35, 2],
  [104, 37, 2],
  [108, 39, 2],
  [112, 41, 2],
  [116, 42, 2],
  [121, 43, 2],
  [125, 44, 2],
  [129, 45, 2],
  [133, 45, 2],
  [137, 45, 2],
  [141, 45, 2],
]
// So many hang there before anybody has helped him, and so many he finds by himself, one between two visits.
const first = 3
const own = 3
export const needed = places.length - first

/** How many he has got since: his own, and those she has laid down for him, a letter each in `land.kept.hung`. */
export const helped = (w, land) => {
  // He can bring one home each visit. A blueprint lets him cast the
  // three together, if he has a real stone to take the impression from.
  const his = w.found.has('edge/plan') ? own : Math.max(0, Math.min(own, w.visits(land.id) - 1))
  return Math.min(needed, his + land.kept.hung.length)
}

/** The stones that hang, and all of them once `bridge` is on. What he still has in his hands does not. */
export function hung(w, land) {
  if (w.on(land, 'bridge')) return places
  return places.slice(places.length - first - helped(w, land) + (land.state.inHand ?? 0))
}

/** Puts the squares of all hanging stones into the ground. Ask again whenever one more hangs. */
export const layStones = (land, w) =>
  hung(w, land).every(([col, row, wide]) =>
    w.plane.put(land, { at: [col, row], map: ['='.repeat(wide)], if: 'wait' }),
  )
