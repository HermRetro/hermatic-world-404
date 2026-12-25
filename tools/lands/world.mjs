// A land by itself in a world like that of the game: with the old road, the stops of every line and a new
// game behind it, because some parts ask for those as soon as they are set down.
import { newGame } from '../../src/game/index.js'
import { createWorld } from '../../src/lands/kit/world.js'
import road from '../../src/lands/road/index.js'
import { outdoors } from '../../src/lands/road/ground.js'
import { legs, stops } from '../../src/lands/stops/index.js'

/** What she can carry on her for good: her tools, and the four that open what the tools do not. */
export const gears = ['handheld', 'cable', 'umbrella']
export const items = ['key', 'fork', 'lens', 'ink', 'flag']
export const everything = [...gears, ...items]

/** The names these are remembered by. */
export const foundOf = (names) => names.map((name) => (items.includes(name) ? 'item:' : 'gear:') + name)

/** An empty world. `things` are names out of `everything`. */
export function outside(things = []) {
  const w = createWorld(outdoors())
  Object.defineProperty(w, 'game', { value: newGame() })
  w.travel = { stops, legs }
  w.missing = []
  w.raise(road)
  w.restore(foundOf(things))
  return w
}

/** One land in a world of its own: `{ w, land }`. */
export function open(def, things = []) {
  const w = outside(things)
  return { w, land: w.raise(def) }
}
