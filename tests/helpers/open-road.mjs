import { newGame } from '../../src/game/index.js'
import { allOpen } from '../../src/lands/road/blocks/began.js'
import { lands } from '../../src/stream/rules.js'

/** A new game in which the old road is open from end to end, for whoever only wants to get along it. */
export function openRoad() {
  const g = newGame()
  lands().wake(g, { found: allOpen })
  return g
}
