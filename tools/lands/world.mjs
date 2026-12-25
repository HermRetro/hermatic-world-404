// A land by itself in a world like that of the game: with the old road, the stops of every line and a new
// game behind it, because some parts ask for those as soon as they are set down.
import { newGame } from '../../src/game/index.js'
import { createWorld } from '../../src/lands/kit/world.js'
import road from '../../src/lands/road/index.js'
import { outdoors } from '../../src/lands/road/ground.js'
import { legs, stops } from '../../src/lands/stops/index.js'
import { foundOf } from './gear.mjs'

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

/** An empty world. `things` are names out of `everything` in gear.mjs, `found` names as a save has them. */
export function outside(things = [], found = []) {
  const w = createWorld(outdoors())
  Object.defineProperty(w, 'game', { value: newGame() })
  w.travel = { stops, legs }
  w.missing = []
  w.raise(road)
  w.restore([...foundOf(things), ...found])
  return w
}

/** One land in a world of its own: `{ w, land }`. */
export function open(def, things = [], found = []) {
  const w = outside(things, found)
  return { w, land: w.raise(def) }
}
