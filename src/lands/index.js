import { createWorld } from './kit/world.js'
import { regionAt } from '../trails/atlas.js'
import { landsNear } from './places.js'
import road from './road/index.js'
import { outdoors } from './road/ground.js'
import { stops, legs } from './stops/index.js'

export { landSound } from './sound/index.js'

// Rooms are read a good way before she can see them.
const early = { x: 1500, y: 1000 }

/** The living part of a game: everything outside the houses. */
export function wake(g, saved) {
  const w = createWorld(outdoors())
  // What stands beside the old trails belongs to the old game as well.
  Object.defineProperty(w, 'game', { value: g })
  w.travel = { stops, legs, wanted: new Set() }
  g.wild = w
  const names = (list) => (Array.isArray(list) ? list.filter((one) => typeof one === 'string') : [])
  w.restore(names(saved?.found), saved?.kept)
  w.seen = new Set(names(saved?.seen))
  w.rest = saved?.rest ?? null
  w.raise(road)
  return w
}

/** What a save remembers of it. */
export const keep = (w) => ({
  found: [...w.found],
  seen: [...w.seen],
  rest: w.rest,
  kept: w.memories(),
})

/** Raises the lands around her once their rooms have arrived. */
export function near(g, packOf) {
  const w = g.wild ?? wake(g, g.country)
  // Somebody may be on the way to a land that is still far from here.
  for (const id of w.travel.wanted) {
    const pack = w.lands.has(id) || packOf(id)
    if (!pack) continue
    if (pack !== true) w.raise(pack.default)
    w.travel.wanted.delete(id)
  }
  const { x, y } = g.hero
  const last = w.surveyed
  if (last && Math.abs(x - last.x) < 64 && Math.abs(y - last.y) < 64 && last.whole) return
  w.surveyed = { x, y, whole: true }
  for (const { id } of landsNear(x, y, early.x, early.y)) {
    if (w.lands.has(id)) continue
    const pack = packOf(id)
    if (pack) w.raise(pack.default)
    else w.surveyed.whole = false
  }
}

/** She is in a land from here on. */
export function enter(g, id) {
  g.land = id
  g.trail = ''
  g.duration = 0
}

// Out on the old trails again, or on the way there.
function leave(g, trail) {
  g.land = null
  g.trail = trail
}

/** What the use button says when nothing on the old trails answers. */
export function prompt(g) {
  const w = g.wild
  if (w.paper) return 'Turn'
  if (w.rewinding) return null
  if (g.hero.ride) return g.hero.ride.prompt?.() ?? null
  return w.target(g.hero)?.label ?? w.gear.prompt(g.hero) ?? null
}

/** What comes before doors, bells and ropes on the old trails: a thing in reach, or whatever fills her hands. */
export function offer(g, input) {
  const w = g.wild
  const h = g.hero
  if (!w || h.climbing) return null
  const busy = w.paper || w.carried || w.rewinding || w.reeling || h.hold || h.looking || h.ride
  return busy || (input.use && w.target(h)) ? { label: prompt(g) } : null
}

/** One step of everything outside the houses, wherever she is. */
export function explore(g, input, dt) {
  const w = g.wild
  const h = g.hero
  w.reduced = g.world.reduced
  w.sky = g.world
  w.carts = g.carts
  const event = w.step(h, input, dt)
  g.region = regionAt(h.x)
  whereabouts(g)
  if (event === 'camp') g.checkpoint = w.rest
  return event
}

// A land is where its rooms are. Everywhere else she is on the old trails,
// and on the one whose ground last held her.
function whereabouts(g) {
  const w = g.wild
  const h = g.hero
  if (h.ride && h.ride.land !== 'road') return enter(g, h.ride.land)
  const at = w.room(h)
  if (at) {
    if (g.land !== at.land.id) enter(g, at.land.id)
    w.seen.add(at.key)
  } else if (g.land) leave(g, w.plane.ledge(Math.round(h.x), Math.round(h.y))?.trail ?? '')
  if (!g.land && h.ground && 'trail' in h.ground) g.trail = h.ground.trail
}

/** Sets her down on the ground below a place: by a fire she rested at, or for the workshop tools. */
export function visit(g, { land: id, x, y }) {
  const { plane, lands } = g.wild
  Object.assign(g.hero, { x, y, vx: 0, vy: 0, hold: null, ride: null, trail: [], lastFloor: y })
  for (let v = y; v < lands.get(id).bottom; v++) {
    if (!plane.filled(x, v, v + 1) && !plane.boards(x, v)) continue
    g.hero.y = g.hero.lastFloor = v
    break
  }
  if (plane.landAt(x, g.hero.y - 8)) enter(g, id)
  else leave(g, plane.ledge(x, g.hero.y)?.trail ?? '')
  g.warp++
}
