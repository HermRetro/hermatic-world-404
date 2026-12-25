// What the organ wants to hear. Its four glass pipes are the four rooms, and none can be blown differently from
// how high the water stands in that room, so a verse is a state of the whole house: Baths, Nave, Well, Tank.
export const verses = [
  [0, 3, 0, 3],
  [2, 1, 1, 2],
  [1, 3, 2, 0],
  // As it was found.
  [0, 2, 1, 3],
]

/**
 * How many puffs each pipe gives. In the last verse somebody has to be at home in the Tank, or the last pipe is
 * one short.
 */
export function puffs({ b, n, w, t, newt }, verse) {
  const blown = [b, n, w, t]
  if (verse === 3 && newt !== 't' && t > 0) blown[3]--
  return blown
}

/** Which of the pipes sounded as the verse wants it. */
export const right = (blown, verse) => blown.map((n, i) => n === verses[verse]?.[i])
