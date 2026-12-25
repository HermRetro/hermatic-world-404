import { hookOf, leftOf, below } from '../line.js'
import { wide } from '../country/size.js'

/**
 * Where a piece of the country shows beside the train: the world x of its left edge, or null. With reduced motion
 * the pieces stand in the carriages one after another, as `stills` shows them.
 */
export function besideAt(land, letter, reduced) {
  const hook = hookOf(land, letter)
  if (hook < 0 || below(land, hook)) return null
  const x = leftOf(land, hook)
  if (!reduced) return x
  const room = Math.round((x - land.left) / wide)
  return room < 0 || room > 9 ? null : land.left + room * wide
}
