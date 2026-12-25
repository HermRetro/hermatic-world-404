import { createWorld } from './kit/world.js'
import { rowOf, topOf } from './kit/tiles.js'
import { regionAt } from '../atlas.js'
import { borders, landsNear } from './places.js'

export { landSound } from './sound/index.js'

// Rooms are read a good way before she can see them.
const early = { x: 1500, y: 1000 }

/** The living part of a game: everything outside the old trails, and what was added to them. */
export function wake(g, saved) {
  const w = createWorld()
  g.wild = w
  const names = (list) => (Array.isArray(list) ? list.filter((one) => typeof one === 'string') : [])
  w.restore(names(saved?.found))
  w.seen = new Set(names(saved?.seen))
  w.rest = saved?.rest ?? null
  return w
}

/** What a save remembers of it. */
export const keep = (w) => ({ found: [...w.found], seen: [...w.seen], rest: w.rest })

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

// Between an old trail and a land the ground is the same height on both sides.
export function cross(g) {
  const h = g.hero
  if (h.ride) return
  if (g.land) {
    for (const border of borders) {
      if (border.land !== g.land || (h.x - border.x) * border.way >= 0) continue
      if (Math.abs(h.y - border.y) > 70) continue
      leave(g, border.trail)
      return border
    }
    return
  }
  for (const border of borders) {
    if (border.trail !== g.trail || Math.abs(h.y - border.y) > 70) continue
    if ((h.x - border.x) * border.way < 0) continue
    enter(g, border.land)
    return border
  }
}

export function enter(g, id) {
  g.land = id
  g.trail = ''
  g.duration = 0
  g.hero.ground = g.hero.climbing = null
}

function leave(g, trail) {
  g.wild.gear.tools.handheld.drop(g.hero)
  g.wild.gear.tools.carry.drop(g.hero)
  g.wild.gear.tools.stick.drop(g.hero)
  g.land = null
  g.trail = trail
  g.region = regionAt(g.hero.x)
  g.hero.ground = g.hero.hold = null
  g.hero.low = false
}

/** What the use button says while she is in a land. */
export function prompt(g) {
  const w = g.wild
  if (w.paper) return 'Turn'
  if (w.rewinding || g.hero.ride) return null
  return w.target(g.hero)?.label ?? w.gear.prompt(g.hero) ?? null
}

/** The same question on the old trails, where only things answer. */
export function offer(g) {
  const w = g.wild
  const found = w && !w.paper && w.target(g.hero)
  return found && { label: found.label, run: () => w.operate(found.it) }
}

/** One step of a land with her in it, or of a ride between two places. */
export function explore(g, input, dt) {
  const w = g.wild
  const h = g.hero
  w.reduced = g.world.reduced
  w.sky = g.world
  w.carts = g.carts
  const event = w.step(h, input, dt)
  g.region = regionAt(h.x)
  if (w.arrived) {
    const { trail } = w.arrived
    w.arrived = null
    if (trail !== undefined) {
      leave(g, trail)
      return event
    }
  }
  const at = w.room(h)
  if (at) {
    g.land = at.land.id
    w.seen.add(at.key)
  }
  if (event === 'camp') g.checkpoint = w.rest
  return event
}

/** One step of what lives beside an old trail. */
export function mingle(g, input, dt) {
  const w = g.wild
  w.reduced = g.world.reduced
  w.sky = g.world
  const event = w.mingle(g.hero, input, dt)
  if (g.hero.ride) enter(g, g.hero.ride.land)
  return event
}

/** Sets her down in a land: by a fire she rested at, or for the workshop tools. */
export function visit(g, { land: id, x, y }) {
  enter(g, id)
  const { plane, lands } = g.wild
  Object.assign(g.hero, { x, y, vx: 0, vy: 0, hold: null, ride: null, trail: [], lastFloor: y })
  for (let v = y; v < lands.get(id).bottom; v++) {
    if (!plane.filled(x, v, v + 1) && !(plane.boards(x, v) && topOf(rowOf(v)) === v)) continue
    g.hero.y = g.hero.lastFloor = v
    break
  }
  g.warp++
}
