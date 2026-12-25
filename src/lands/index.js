import { createWorld } from './kit/world.js'
import { regionAt } from '../trails/atlas.js'
import { landsNear } from './places.js'
import road from './road/index.js'
import { outdoors } from './road/ground.js'

export { landSound } from './sound/index.js'

// Rooms are read a good way before she can see them.
const early = { x: 1500, y: 1000 }

/** The living part of a game: everything outside the houses. */
export function wake(g, saved) {
  const w = createWorld(outdoors())
  // What stands beside the old trails belongs to the old game as well.
  Object.defineProperty(w, 'game', { value: g })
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
  if (g.land !== id) undress(g.hero)
  g.land = id
  g.trail = ''
  g.duration = 0
}

// What a land has put on her, or into her hands, stays there.
const undress = (h) => Object.assign(h, { wears: null, holds: null })

// Out on the old trails again, or on the way there.
function leave(g, trail) {
  undress(g.hero)
  g.land = null
  g.trail = trail
}

/** What the use button says when nothing on the old trails answers. */
export function prompt(g) {
  const w = g.wild
  if (w.paper) return 'Turn'
  if (w.rewinding || g.hero.ride) return null
  return w.target(g.hero)?.label ?? w.gear.prompt(g.hero) ?? null
}

/** What comes before doors, bells and ropes on the old trails: whatever has her busy, or a place for her load. */
export function offer(g, input) {
  const w = g.wild
  const h = g.hero
  if (!w || h.climbing) return null
  const busy = w.paper || w.rewinding || w.reeling || h.hold || h.looking || h.ride
  // With a load on her head Up and Down are for the load, and with Down so is E.
  const laying = w.gear.full() && (input.down || input.drop)
  const loaded = w.carried && (!input.use || laying || w.target(h)?.it.kind.wants)
  return busy || laying || loaded ? { label: prompt(g) } : null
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
