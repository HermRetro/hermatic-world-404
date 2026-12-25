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
// So many hang there before anybody has helped him.
const first = 3

/** The stones that hang: three, one for each in `land.kept.stones`, and all of them once `bridge` is on. */
export const hung = (w, land) =>
  w.on(land, 'bridge') ? places : places.slice(-Math.min(places.length, first + (land.kept.stones ?? 0)))

/** Puts the squares of all hanging stones into the ground. Ask again whenever one more hangs. */
export const layStones = (land, w) =>
  hung(w, land).every(([col, row, wide]) =>
    w.plane.put(land, { at: [col, row], map: ['='.repeat(wide)], if: 'wait' }),
  )
