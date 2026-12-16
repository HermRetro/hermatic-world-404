import { createTrials } from './trials.js'
import { createTales } from './story.js'
import { createPuzzles } from './puzzles.js'
import { byId, markers, neighbor, jetty } from './routes.js'
import { onFoot, move, board, canLand, land } from './travel.js'
import { setTime } from '../nature/simulation.js'
import { floorAt } from '../atlas.js'

export function journey(saved = null) {
  const seen = Array.isArray(saved?.seen) ? saved.seen.filter((id) => byId.has(id)) : []
  return {
    trials: createTrials(saved?.trials),
    tales: createTales(saved?.tales),
    puzzles: createPuzzles(saved?.puzzles),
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
function say(g, notice, event) {
  g.notice = notice
  g.duration = event === 'talk' || notice.length > 22 ? 3.8 : 1.85
  return event
}
function visit(g, zone, x, dir = 1) {
  g.journey.seen.add(zone.id)
  g.journey.last = zone.id
  g.away = { zone, hero: onFoot(zone, x, dir), ride: '', sites: markers(zone) }
  g.warp++
  return say(g, zone.name, 'join')
}
export function departure(g) {
  if (
    g.trail ||
    !g.hero.ground ||
    Math.abs(g.hero.x - jetty) > 25 ||
    Math.abs(g.hero.y - floorAt(g.hero.x)) > 3
  )
    return
  return {
    label: 'Voyage',
    run() {
      g.journey ??= journey()
      return visit(g, byId.get(g.journey.last), 103)
    },
  }
}

// Residents move between the workbench and their evening stop. Companions
// keep close to the path after the player earns their trust.
export function locals(g) {
  const c = g.world.zones[g.region]
  const t = g.world.reduced ? 0 : g.world.ticks / 120
  const dx = Math.sin(t / 5)
  const npc = 190 + 29 * c.night + dx * 17
  const pet = 1211 + 23 * Math.sin(t / 3)
  const follower = g.journey.tales.state(g.away.zone.id).friendly
  const approach = follower ? Math.max(-16, Math.min(16, (g.away.hero.x - pet) / 4)) : 0
  return [
    { kind: 'talk', x: npc, dir: Math.cos(t / 5) > 0 ? 1 : -1 },
    {
      kind: 'friend',
      x: pet + approach,
      dir: approach ? Math.sign(approach) : Math.cos(t / 3) > 0 ? 1 : -1,
    },
  ]
}
export function nearestSite(g) {
  const { zone, sites, hero } = g.away
  if (!hero.ground && !hero.swimming) return
  let result,
    best = 27
  for (const site of sites.concat(locals(g))) {
    const d = Math.abs(hero.x - site.x)
    if (d >= best) continue
    if (hero.swimming && Math.abs(hero.y - zone.ground(site.x)) > 43) continue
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
    { tales, puzzles } = g.journey
  if (a.ride) {
    const catchNotice = g.journey.trials.collect(a, true)
    if (catchNotice) return say(g, catchNotice, 'chime')
    if (!canLand(a)) return
    land(a)
    return 'leave'
  }
  const site = nearestSite(g)
  if (!site) return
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
    case 'cross':
      if (!tales.state(id).restored) return say(g, 'Light the local signal first', 'locked')
      return visit(g, byId.get(zone.shortcut), 1320, -1)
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
      setTime(g.world, { ...g.world.preview, hour: clock.hour >= 6 && clock.hour < 18 ? 21 : 8 })
      return say(g, clock.hour >= 6 && clock.hour < 18 ? 'Night watch' : 'Daybreak', 'camp')
    }
    case 'puzzle':
      return say(g, puzzles.act(id, site.index), 'chime')
    default: {
      const result = tales.act(id, site.kind)
      return say(g, result.notice, result.event)
    }
  }
}
export function exploreFrontier(g, input) {
  if (input.use || (g.away.ride === 'rope' && input.jump)) {
    const event = interact(g)
    if (event) return event
  }
  move(g.away, input, g.world.ticks)
  if (g.away.ride) {
    const hit = g.journey.trials.collect(g.away, false)
    if (hit) return say(g, hit, 'chime')
  }
}
