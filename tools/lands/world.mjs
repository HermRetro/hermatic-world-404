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

/** Her body at a place, at rest, as the game makes it. */
export const body = (x, y) => ({
  x,
  y,
  vx: 0,
  vy: 0,
  dir: 1,
  ground: null,
  hold: null,
  ride: null,
  buffer: 0,
  coyote: 0,
  landing: 0,
  lastFloor: y,
  low: false,
  swimming: false,
  turned: false,
  sit: 0,
  grip: 0,
  dropping: 0,
  downFor: 0,
  trail: [],
})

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
