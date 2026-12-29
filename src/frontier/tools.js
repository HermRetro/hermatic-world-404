// Pocket tools out at sea. Anything attached to a machine belongs to
// the visit. Only a completed movement of the machine goes in the journal.
import { equipped } from '../game/inventory.js'

const reach = { bobbin: 112, fork: 132, lens: 108, cable: 140, umbrella: 92, key: 48, ink: 24 }
const fits = {
  bobbin: ['drowned', 'shore', 'amber', 'root', 'frost', 'glass', 'silent', 'basin'],
  fork: ['drowned'],
  lens: ['glass', 'basin'],
  cable: ['root'],
  umbrella: ['amber'],
  key: ['silent', 'amber', 'basin'],
  ink: ['silent'],
}

// The rock in front of a station can hide its foot. Aim just under
// the working face, and favour the mechanism already in her hands.
function fitting(a, tool) {
  const { hero: h, zone } = a
  if (!fits[tool]?.includes(zone.id)) return
  let best = Infinity,
    near
  for (const site of a.sites) {
    if (site.kind !== 'puzzle') continue
    const dx = site.x - h.x
    const dy = zone.ground(site.x) - h.y
    if (Math.hypot(dx, dy) > reach[tool] || (Math.abs(dx) > 22 && dx * h.dir < 0)) continue
    if (Math.abs(dy) > 52) continue
    if (Math.abs(dx) < best) {
      near = site
      best = Math.abs(dx)
    }
  }
  return near
}

function cast(a, tool, x, y) {
  a.cast = { tool, x, y, age: 0 }
}

const operate = { event: 'operate' }
const no = { event: 'locked' }
const response = (notice) => ({ event: 'chime', notice })

export function turn(g, i, tool = 'hand', other = -1) {
  const a = g.away
  const { id } = a.zone
  const p = g.journey.puzzles
  if (p.solved(id)) return
  const brace = a.brace?.index ?? -1
  // A sheet of ink holds the rest of the clock train back for one
  // stroke. A glass holds one mirror against the next incoming beam.
  const useBrace = id === 'silent' ? brace > i : id === 'glass' && brace === i - 1
  const notice = p.act(id, i, tool, useBrace ? brace : other)
  if (!notice) return
  const after = p.lights(id)
  if (useBrace && (id === 'silent' || after[i])) a.brace = null
  a.reaction = { index: i, tool, other, age: 0 }
  a.rang = { index: i, age: 0 }
  if (p.solved(id)) a.brace = a.spring = a.link = a.echo = null
  return response(notice)
}

function work(g, tool) {
  const a = g.away
  const { zone, hero: h } = a
  const { id } = zone
  if ((!h.ground && !h.swimming) || g.journey.puzzles.solved(id)) return
  const site = fitting(a, tool)
  if (!site) return
  const { index: i, x } = site
  const y = zone.ground(x) - 42
  cast(a, tool, x, y)
  switch (tool) {
    case 'key':
      // Wind here, walk away. Taking the key back unwinds it.
      a.spring = a.spring?.index === i ? null : { index: i, x, y, age: 0 }
      return operate
    case 'ink':
      a.brace = a.brace?.index === i ? null : { index: i, x, y, tool }
      return operate
    case 'lens':
      if (id === 'basin') {
        a.project = a.project ? null : { age: 0 }
        return operate
      }
      // Only a dark mirror needs the spare light.
      if (i === 2 || g.journey.puzzles.lights(id)[i + 1]) return no
      a.brace = a.brace?.index === i ? null : { index: i, x, y, tool }
      return operate
    case 'fork':
      // Store the ring of a particular bell without moving its
      // clapper, then play it from under another arch.
      if (!a.echo) {
        a.echo = { index: i, x, y }
        a.rang = { index: i, age: 0 }
        return { event: 'chime' }
      }
      {
        const note = a.echo
        a.echo = null
        cast(a, tool, note.x, note.y)
        return turn(g, note.index, tool)
      }
    case 'cable':
      if (!a.link) {
        a.link = { index: i, x, y }
        return operate
      }
      {
        const from = a.link
        a.link = null
        if (from.index === i) return operate
        return turn(g, i, tool, from.index)
      }
    default:
      return turn(g, i, tool)
  }
}

function aboard(g, tool) {
  const a = g.away
  const { ride, hero: h } = a
  const { trials } = g.journey
  if (ride === 'boat' && tool === 'bobbin') {
    const notice = trials.collect(a, true, 112)
    if (!notice) return
    cast(a, tool, a.caught.x, a.caught.y - 14)
    return response(notice)
  }
  if (ride === 'train' && tool === 'flag') {
    // Arm the whistle for just the next passing post.
    if (trials.solved('rail')) return
    a.ready = !a.ready
    return operate
  }
  if (ride !== 'glider' && ride !== 'rope') return
  if (tool === 'flag') {
    const notice = trials.collect(a, false, 48)
    if (!notice) return
    cast(a, tool, a.caught.x, a.caught.y - 21)
    return response(notice)
  }
  // Opening the umbrella arrests a dive. The updraught has to
  // supply the lift as before.
  if (ride === 'glider' && tool === 'umbrella') {
    if (h.vy > 0) h.vy = 0
    a.canopy = { age: 0 }
    return operate
  }
}

const life = [
  ['cast', 0.52],
  ['caught', 1.2],
  ['reaction', 1.45],
  ['project', 12],
  ['canopy', 1.5],
  ['rang', 0.15],
]

// One tick of the mechanisms that stay behind while she walks on.
export function ticking(g) {
  const a = g.away
  for (const [name, seconds] of life) {
    if (a[name] && (a[name].age += 1 / 120) >= seconds) a[name] = null
  }
  if (a.ride !== 'train') a.ready = false
  if (a.ride !== 'glider') a.canopy = null
  if (a.spring && (a.spring.age += 1 / 120) >= 3) {
    const { x, y, index } = a.spring
    a.spring = null
    cast(a, 'key', x, y)
    return turn(g, index, 'key')
  }
}

export function toolUse(g) {
  const a = g.away
  const tool = equipped(g.wild)
  const result = a.ride ? aboard(g, tool) : work(g, tool)
  if (result) return result
  const h = a.hero
  cast(a, tool, h.x + Math.min(80, reach[tool] ?? 36) * h.dir, h.y - 20)
  a.cast.missed = true
  return no
}

export function soundPost(g) {
  const a = g.away
  if (!a.ready || a.ride !== 'train') return
  const notice = g.journey.trials.collect(a, true)
  if (!notice) return
  a.ready = false
  cast(a, 'flag', a.caught.x, a.caught.y)
  return response(notice)
}
