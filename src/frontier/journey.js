import { soundPost, ticking, toolUse, turn } from './tools.js'
import { createTrials } from './trials.js'
import { createTales } from './story.js'
import { tales } from './story/tales.js'
import { createPuzzles } from './puzzles.js'
import { byId, markers, neighbor, relayAt, routes } from './routes.js'
import { onFoot, move, board, canLand, land } from './travel.js'
import { setTime } from '../nature/simulation.js'
import { pickUp } from '../lands/road/keepsakes.js'

export function journey(saved = null) {
  const seen = Array.isArray(saved?.seen) ? saved.seen.filter((id) => byId.has(id)) : []
  const puzzles = createPuzzles(saved?.puzzles)
  const trials = createTrials(saved?.trials)
  const hasStar = (id) => puzzles.solved(id) || trials.solved(id)
  return {
    trials,
    puzzles,
    tales: createTales(saved?.tales, hasStar),
    seen: new Set(seen),
    last: byId.has(saved?.last) ? saved.last : 'coast',
  }
}
export function journal(j) {
  if (!j) return
  return {
    trials: j.trials.save(),
    tales: j.tales.save(),
    puzzles: j.puzzles.save(),
    seen: [...j.seen],
    last: j.last,
  }
}
/** Two journals of the same voyage in one: whatever is solved, gathered or repaired in either is so. */
export function joined(theirs, ours) {
  const [a, b] = [journey(theirs), journey(ours)]
  const [one, two] = [journal(a), journal(b)]
  const restored = [...new Set([...one.tales.restored, ...two.tales.restored])]
  const items = { ...one.tales.items, ...two.tales.items }
  // What went into a repair is no longer in her pocket.
  for (const id of restored) delete items[tales[id].item]
  const solved = Object.keys(one.puzzles).filter((id) => a.puzzles.solved(id) && !b.puzzles.solved(id))
  return {
    trials: Object.fromEntries(
      Object.entries(two.trials).map(([id, mask]) => [id, mask | one.trials[id]]),
    ),
    tales: { ...two.tales, restored, items },
    puzzles: { ...two.puzzles, ...Object.fromEntries(solved.map((id) => [id, one.puzzles[id]])) },
    seen: [...new Set([...one.seen, ...two.seen])],
    last: two.last,
  }
}
// Decode a deferred journal with the same validators used when embarking.
// Completion is derived, never trusted from a flag in an old save.
export function journeyCounts(j) {
  const counts = { stars: 0, signals: 0 }
  if (!j) return counts
  const live = typeof j.tales?.state === 'function' ? j : journey(j)
  for (const { id } of routes) {
    if (!live.puzzles.solved(id) && !live.trials.solved(id)) continue
    counts.stars++
    if (live.tales.state(id).restored) counts.signals++
  }
  return counts
}
export function journeyComplete(j) {
  return journeyCounts(j).signals === routes.length
}

function say(g, notice, event) {
  g.notice = notice
  g.duration = notice.length > 22 ? 3.8 : 1.85
  return event
}
function visit(g, zone, x, dir = 1) {
  g.journey.seen.add(zone.id)
  g.journey.last = zone.id
  g.away = { zone, hero: onFoot(zone, x, dir), ride: '', sites: markers(zone) }
  g.warp++
  return say(g, zone.name, 'join')
}
export function embark(g) {
  g.journey ??= journey()
  return visit(g, byId.get(g.journey.last), 103)
}

export function nearestSite(g) {
  const { zone, sites, hero } = g.away
  if (!hero.ground && !hero.swimming) return
  let result,
    best = 27
  for (const site of sites) {
    const d = Math.abs(hero.x - site.x)
    if (d >= best) continue
    if (hero.swimming && Math.abs(hero.y - zone.ground(site.x)) > 43) continue
    const { tales, puzzles } = g.journey
    if (site.kind === 'puzzle' && puzzles.solved(zone.id)) continue
    if ((site.kind === 'gather' || site.kind === 'repair') && !tales.label(zone.id, site.kind)) continue
    best = d
    result = site
  }
  return result
}
const boardLabels = { boat: 'Set sail', train: 'Drive', glider: 'Glide', rope: 'Swing' }
export function prompt(g) {
  const a = g.away,
    { tales, puzzles } = g.journey,
    { zone, ride } = a
  if (ride) return canLand(a) ? 'Dismount' : g.journey.trials.label(a)
  const site = nearestSite(g)
  if (!site) return null
  switch (site.kind) {
    case 'board':
      return boardLabels[zone.ride]
    case 'home':
      return 'Sunset Lake'
    case 'east':
    case 'west':
      return neighbor(zone, site.kind === 'east' ? 1 : -1)
        .name.split(' ')
        .at(-1)
    case 'cross':
      return tales.state(zone.id).restored ? 'Signal' : 'Inspect'
    case 'rest':
      return 'Rest'
    case 'puzzle':
      return puzzles.label(zone.id, site.index)
    default:
      return tales.label(zone.id, site.kind)
  }
}

function interact(g) {
  const a = g.away,
    { zone } = a,
    { tales } = g.journey
  if (a.ride) {
    const catchNotice = g.journey.trials.collect(a, true)
    if (catchNotice) {
      a.ready = false
      return say(g, catchNotice, 'chime')
    }
    if (!canLand(a)) return
    land(a)
    return 'leave'
  }
  const site = nearestSite(g)
  if (!site) return
  // Taking the part or solving the last socket removes the prompt before
  // her hand reaches it. Keep the spot for that gesture.
  if (site.kind === 'gather' || site.kind === 'repair' || site.kind === 'puzzle') {
    a.reach = site.x
    a.hero.dir = Math.sign(site.x - a.hero.x) || a.hero.dir
  }
  const { id } = zone
  switch (site.kind) {
    case 'home':
      g.away = null
      g.warp++
      g.hero.vx = 0
      return say(g, 'Sunset Lake', 'leave')
    case 'east':
      return visit(g, neighbor(zone, 1), 65)
    case 'west':
      return visit(g, neighbor(zone, -1), 1380, -1)
    case 'cross': {
      if (!tales.state(id).restored) return say(g, 'Light the local signal first', 'locked')
      const destination = byId.get(zone.shortcut)
      return visit(g, destination, relayAt(destination) - 29, -1)
    }
    case 'board':
      board(a, site.x)
      return say(
        g,
        zone.ride === 'rope'
          ? 'Jump to release'
          : zone.ride === 'glider'
            ? 'Hold jump for lift'
            : 'Steer to the other bank',
        'ride',
      )
    case 'rest': {
      const clock = g.world.zones[g.region]
      const dusk = clock.hour >= 6 && clock.hour < 18
      setTime(g.world, { ...g.world.preview, hour: dusk ? 21 : 8 })
      return say(g, dusk ? 'Night watch' : 'Daybreak', 'camp')
    }
    case 'puzzle':
      return report(g, turn(g, site.index))
    default: {
      const result = tales.act(id, site.kind)
      if (result) return say(g, result.notice, result.event)
    }
  }
}
function report(g, result) {
  if (result?.notice) return say(g, result.notice, result.event)
  return result?.event
}
export function exploreFrontier(g, input) {
  // A hand input gets this tick to itself. A spring that comes due
  // in the same moment goes on the next step.
  if (input.use || (g.away.ride === 'rope' && input.jump)) {
    const event = interact(g)
    if (event) return event
  }
  const here = g.away
  const result = input.tool ? toolUse(g) : ticking(g)
  move(here, input, g.world.ticks)
  if (pickUp(g)) return 'found'
  if (result?.notice) return report(g, result)
  if (here.ride) {
    const post = soundPost(g)
    if (post) return report(g, post)
    const hit = g.journey.trials.collect(g.away, false)
    if (hit) return say(g, hit, 'chime')
  }
  return result?.event
}
