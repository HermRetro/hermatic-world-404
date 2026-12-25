// Small sums that many need. `clamp`, `ease` and `lerp` are in the engine, core/math.

/** Moves a value towards a goal, never past it and never by more than `most`. */
export const toward = (value, goal, most) => value + Math.max(-most, Math.min(most, goal - value))

/** What is left of a number after whole rounds of `n`, below zero as well. */
export const mod = (a, n) => ((a % n) + n) % n

/** A number that belongs to a name, the same in every game, below `most`. */
export function seedOf(text, most = 2147483647) {
  let n = 7
  for (const char of text) n = (n * 31 + char.charCodeAt(0)) % most
  return n
}
