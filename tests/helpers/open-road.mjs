import { newGame } from '../../src/game/index.js'
import { allOpen } from '../../src/lands/road/blocks/began.js'
import { lands } from '../../src/stream/rules.js'

/** A new game in which the old road is open from end to end, for whoever only wants to get along it. */
export function openRoad() {
  const g = newGame()
  lands().wake(g, { found: allOpen })
  return g
}

/**
 * Takes the rope, lift or vehicle she stands before to its other end. `step(input)` is one step of the game,
 * `way` the keys that mean it. What is at its other end just now has to be called first.
 */
export function cross(g, step, way) {
  const under = () => g.hero.climbing || g.hero.ride
  for (let i = 0; i < 4 && !under(); i++) {
    step(way)
    for (let j = 0; j < 1500 && !under(); j++) step({})
  }
  for (let j = 0; j < 6000 && (under() || !g.hero.ground); j++) step({})
  for (let j = 0; j < 60; j++) step({})
}
