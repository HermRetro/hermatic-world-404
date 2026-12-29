import { createWorld } from './kit/world.js'
import { breakOff } from './kit/text/speech.js'
import { camps, ledges, regionAt } from '../trails/atlas.js'
import { lands as built, landsNear } from './places.js'
import { notice } from './notices.js'
import between from './between/index.js'
import road from './road/index.js'
import { secondPost } from './road/second-post.js'
import { begin } from './road/blocks/began.js'
import { outdoors } from './road/ground.js'
import { rejoin } from './kit/parts/squares/company.js'
import { square } from './kit/parts/squares/square.js'
import { nameFires } from './road/hearths.js'
import { lists } from './lists.js'
import { prompts } from './words.js'

export { lookAt, looking } from './road/homes/gaze.js'
export { landSound } from './sound/index.js'

// Rooms are read a good way before she can see them.
const early = { x: 1500, y: 1000 }

/** The living part of a game: everything outside the houses. */
export function wake(g, saved) {
  const w = createWorld(outdoors())
  // What stands beside the old trails belongs to the old game as well.
  Object.defineProperty(w, 'game', { value: g })
  Object.assign(w, lists())
  g.wild = w
  const names = (list) => (Array.isArray(list) ? list.filter((one) => typeof one === 'string') : [])
  w.seen = new Set(names(saved?.seen))
  w.rest = restOf(saved?.rest)
  w.sky.over(g.world)
  w.visit = (place) => visit(g, place)
  // The weather at the harbour's mast hangs over everything until somebody takes it down.
  w.sky.flag = () => w.keptOf('harbour').weather
  const found = new Set(names(saved?.found))
  nameFires({ found }, litFires(g))
  begin(
    found,
    [...g.seen].map((id) => ledges[id].key),
  )
  w.restore([...found], saved?.kept)
  w.recount(saved?.visits)
  // The hollows beside the rides come first: a ride wants to know where the floor of its halfway is.
  w.raise(between)
  w.raise(road)
  rejoin(w, square)
  w.missing = []
  w.warmed = g.fires.size
  // On the old road only loading the game counts as coming.
  w.arrive('road')
  return w
}

const restOf = (rest) =>
  typeof rest?.land === 'string' && Number.isFinite(rest.x) && Number.isFinite(rest.y) ? rest : null
const litFires = (g) => camps.filter((one) => g.fires.has(one.id)).map((one) => one.fire)

/** What a save remembers of it. */
export const keep = (w) => ({
  found: [...w.found],
  seen: [...w.seen],
  rest: w.rest,
  ...w.memories(),
})

/** What the lands raised since the last save began with, as `kept` of a save. */
export const begun = (w) => w.begun
/** What `keep` gave has been written down. */
export const written = (w) => w.written()
/** She rested at a fire of the old road. The one on the shore is where every visit begins, so it is not kept. */
export function restAt(g, { x, y }) {
  if (g.wild) g.wild.rest = { land: 'road', x, y }
}
/** Whether something waits to be written down, be it only what is `due` from the last time. */
export const unwritten = (w, due = false) => w.unwritten(due)

/** Whether she has yet to find out that she can. */
export const canLearnToWait = (g) => !!g.wild && g.wild.sky.untold(g.hero)

/** Whether she sits where the hours can be let go by with Up, for the buttons on a phone. */
export const canWait = (g) => !!g.wild && g.hero.sit > 0 && g.wild.sky.restful(g.hero)

// Those around her, and those far away of which something hangs here or to which she is on the way.
const needed = (w, x, y) => [
  ...new Set([...landsNear(x, y, early.x, early.y), ...built.filter(({ id }) => w.wanted.has(id))]),
]

/**
 * Raises the lands around her once their rooms have arrived, and lets the time outside go on, wherever she is.
 * What has not arrived yet stands in `w.missing`.
 */
export function near(g, packOf) {
  const w = g.wild ?? wake(g, g.country)
  w.elapse(1 / 120)
  if (g.room || g.away) {
    w.sky.step(1 / 120, true)
    // Nobody is heard through a door or over the sea.
    breakOff(w)
  }
  secondPost(w)
  const { x, y } = g.hero
  const { surveyed: last, wanted } = w
  const still = last && Math.abs(x - last.x) < 64 && Math.abs(y - last.y) < 64
  if (still && last.wanted === wanted.size && !w.missing.length) return
  w.surveyed = { x, y, wanted: wanted.size }
  w.missing = needed(w, x, y).filter(({ id }) => {
    if (w.lands.has(id)) return false
    const pack = packOf(id)
    if (pack) w.raise(pack.default)
    return !pack
  })
}

/** Everything around her is there before she takes her first step, for the first picture. */
export function awaken(g, packOf) {
  near(g, packOf)
  g.wild.hero = g.hero
  g.wild.waken(g.hero)
}

/**
 * The gold stone in the grass, for whoever lets it fall out of the zero: where it lies, and `paint(b, t)`. Nothing
 * once it has gone home. `without(draw)` draws the world as if it were not there.
 */
export function fallen({ wild: w }) {
  const it = w?.lands.get('road').things.find(({ art }) => art === 'gold')
  if (!it || it.mode === 'home') return null
  return {
    x: it.x,
    y: it.y,
    paint: (b, t) => it.kind.atop(it, b, w, t),
    without(draw) {
      const { awake } = w
      w.awake = awake.filter((one) => one !== it)
      try {
        return draw()
      } finally {
        w.awake = awake
      }
    },
  }
}

/** She goes back to her fire: whatever had her busy is over, the paper she held and what was being said as well. */
export function interrupt(w) {
  w.gear.tools.pocket.drop()
  w.paper = w.rewinding = w.gaze = null
  breakOff(w)
}

// Whatever she did in the land behind her is written down.
const parting = (g, id) => g.land && g.land !== id && g.wild?.save()

/** She is in a land from here on. */
export function enter(g, id) {
  parting(g, id)
  if (g.land !== id) undress(g.hero)
  g.land = id
  g.trail = ''
  g.duration = 0
}

// What a land has put on her, or into her hands, stays there.
const undress = (h) => Object.assign(h, { wears: null, holds: null })

// Out on the old trails again, or on the way there.
function leave(g, trail) {
  parting(g, null)
  undress(g.hero)
  g.land = null
  g.trail = trail
}

/** What the use button says when nothing on the old trails answers. */
export function prompt(g) {
  const w = g.wild
  if (w.paper) return prompts.turn
  if (w.rewinding) return null
  if (g.hero.ride) return g.hero.ride.prompt?.() ?? null
  if (g.hero.hold?.prompt) return g.hero.hold.prompt()
  return w.target(g.hero)?.label ?? w.gear.prompt(g.hero) ?? null
}

/** What comes before doors, bells and ropes on the old trails: whatever has her busy, a place for her load, a ride. */
export function offer(g, input) {
  const w = g.wild
  const h = g.hero
  if (!w || h.climbing) return null
  const busy = w.paper || w.rewinding || h.hold || h.looking || h.ride
  // With a load on her head Up and Down are for the load, and with Down so is E.
  const laying = w.gear.full() && (input.down || input.drop)
  const near = w.target(h)?.it
  const loaded = w.carried && (!input.use || laying || near?.kind.wants)
  // A way on is more to her than what is written beside it. Down and Up find their rides by themselves.
  const leaves = (near?.ride || near?.kind.opens) && !input.drop && !input.upTap
  return busy || laying || loaded || leaves ? { label: prompt(g) } : null
}

/** The ride that stops at an old mouth or door of the road, for whoever gets on with Up or Down. */
export function boarding(g, { x, y }) {
  const w = g.wild
  const stop = w?.awake.find((it) => it.ride && it.which < 2 && it.x === x && Math.abs(it.y - y) < 16)
  if (!stop) return null
  return { label: stop.kind.prompt(stop, w), run: () => stop.kind.use(stop, w, g.hero) }
}

/** One step of everything outside the houses, wherever she is. */
export function explore(g, input, dt) {
  const w = g.wild
  const h = g.hero
  w.reduced = g.world.reduced
  w.carts = g.carts
  const before = { x: h.x, y: h.y, land: w.plane.landAt(h.x, h.y - 8) }
  const event = w.step(h, input, dt)
  if (w.missing.length) hold(w, h, before)
  g.region = regionAt(h.x)
  whereabouts(g)
  if (w.ticks % 12 === 0) remarks(g)
  // Before anything is saved because of it.
  if (event || w.ticks % 24 === 0) notice(w)
  if (event === 'camp') g.checkpoint = w.rest
  return event
}

// The land behind the border is still on its way: the last step out of this one waits for it. A ride
// waits by itself at its end, until there is ground to set her down on.
function hold(w, h, { x, y, land }) {
  if (!land || h.ride || w.plane.landAt(h.x, h.y - 8)) return
  const coming = w.missing.some(
    (one) => h.x >= one.left && h.x < one.right && h.y - 8 >= one.top && h.y - 8 < one.bottom,
  )
  if (!coming) return
  Object.assign(h, { x, y, vx: 0, vy: 0, lastFloor: y })
}

// Fires of the old road she has been at keep their names for good.
function remarks(g) {
  const { wild: w } = g
  if (g.fires.size === w.warmed) return
  w.warmed = g.fires.size
  nameFires(w, litFires(g))
}

// A land is where its rooms are. Everywhere else she is on the old trails,
// and on the one whose ground last held her.
function whereabouts(g) {
  const w = g.wild
  const h = g.hero
  if (h.ride && h.ride.land !== 'road') return enter(g, h.ride.land)
  const at = w.room(h)
  if (at) {
    w.arrive(at.land.id)
    if (g.land !== at.land.id) enter(g, at.land.id)
    // The hollows beside the rides are on no map.
    if (at.land.def !== between) w.seen.add(at.key)
  } else if (g.land) leave(g, w.plane.ledge(Math.round(h.x), Math.round(h.y))?.trail ?? '')
  if (!g.land && h.ground && 'trail' in h.ground) g.trail = h.ground.trail
}

/** Sets her down on the ground below a place: by a fire she rested at, or for the workshop tools. */
export function visit(g, { land: id, x, y }) {
  const { plane, lands } = g.wild
  if (!lands.has(id)) return
  Object.assign(g.hero, { x, y, vx: 0, vy: 0, hold: null, ride: null, trail: [], firm: null })
  g.hero.lastFloor = y
  for (let v = y; v < lands.get(id).bottom; v++) {
    if (!plane.filled(x, v, v + 1) && !plane.boards(x, v)) continue
    g.hero.y = g.hero.lastFloor = v
    break
  }
  if (plane.landAt(x, g.hero.y - 8)) enter(g, id)
  else leave(g, plane.ledge(x, g.hero.y)?.trail ?? '')
  g.wild.hero = g.hero
  g.hero.arrived = true
  g.wild.sky.settle()
  g.warp++
}
