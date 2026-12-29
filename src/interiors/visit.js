import { allowed, catches, echo, mechanism } from './mechanisms.js'
import { equipped } from '../game/inventory.js'
import { contacts, trialFor, turnPart } from '../nature/trials.js'
import { landNamed } from '../lands/places.js'
import { east, hollow } from '../trails/regions/lantern-hollow.js'
import { clamp } from '@hermretro/hermatic-engine/core/math'
import { nearest, regionAt } from '../trails/atlas.js'
import { combination, fixture } from './places.js'

function throughDoor(g, x, ground, y = ground.y) {
  Object.assign(g.hero, { x, y, lastFloor: y, ground, vx: 0, vy: 0, landing: 0, buffer: 0 })
  g.region = regionAt(g.room?.outside ?? x)
  g.quiet = g.duration = 0
  g.warp++
}

export function enter(g, gate) {
  const { place, floor, x, outside, altitude } = gate
  g.room = { place, outside, altitude, floor, scope: null, slope: 0, trial: trialFor(g, place), mechanism: mechanism(g, place.id) }
  g.discoveries.add(floor.id)
  throughDoor(g, x, floor)
  return place.id
}

function cast(g, tool) {
  const { room, hero: h } = g
  const available = [...contacts(room, tool), ...catches(room, tool)]
  const reach = tool === 'fork' ? 132 : tool === 'lens' ? 108 : tool === 'umbrella' ? 92 : 112
  if (!room.place.kind)
    for (const p of room.place.devices) {
      if (!p.unlock || p.floor !== room.floor || g.discoveries.has(p.unlock)) continue
      if (p.unlock === 'beacon' ? tool === 'lens' : tool === 'bobbin') available.push(p)
    }
  const dx = (p) => (p.x - h.x) * h.dir
  const hit = available.filter((p) => dx(p) >= -10 && dx(p) <= reach)
    .sort((a, b) => Math.abs(dx(a)) - Math.abs(dx(b)))[0]
  const x = hit?.x ?? clamp(h.x + h.dir * reach, room.floor.left, room.floor.right)
  room.cast = { x, y: h.y - 22, tool, tick: g.world.ticks, hit: !!hit }
  return hit
}

export function useFixture(g, input) {
  const { room, hero: h } = g
  const tool = input.tool && h.ground && !input.use && !input.upTap && equipped(g.wild)
  const p = tool ? cast(g, tool) : fixture(g)
  if (!p) return
  if (p.goal) {
    const down = p.goal.y > h.y
    if (!input.use && !(down ? input.drop : input.upTap)) return
    room.slope = (p.end - p.x) / (p.goal.y - h.y)
    if (!room.slope) h.ladderStart = { x: h.x, y: h.y, rungY: Math.min(h.y, p.goal.y) }
    h.x = p.x
    h.climbing = p.goal
    h.ground = null
    h.vx = h.buffer = 0
    if (room.slope) h.dir = Math.sign(p.end - p.x)
    return 'climb'
  }
  if (!input.use && !input.upTap && !tool) return
  if (p.effect === 'echo') return echo(g)
  if (p.effect === 'mill') {
    room.mechanism.wound = 1
    return 'chime'
  }
  if (p.part !== undefined) {
    room.reach = tool ? h.x + h.dir * 13 : p.x
    return turnPart(room, p.part, tool)
  }
  if (p.outside !== undefined) {
    g.room = null
    g.trail = p.trail
    throughDoor(g, p.outside, p.trail === hollow ? east : nearest(p.outside, p.trail), p.altitude)
    return 'leave'
  }
  if (p.unlock) {
    // The last turn takes the mechanism out of the list of usable fixtures.
    room.reach = tool ? h.x + h.dir * 13 : p.x
    h.dir = Math.sign(p.x - h.x) || h.dir
    if (room.trial && !room.trial.ready) {
      room.trial.pulse = 1
      return 'turn'
    }
    if (!allowed(room, p.unlock, tool)) {
      room.mechanism.tug = g.world.ticks
      return 'turn'
    }
    if (p.dial !== undefined) {
      g.dials[p.dial] = (g.dials[p.dial] + 1) % 3
      // A hand moves the belt one seat along. A thread can slip under the rim.
      if (!tool && p.dial < 2) g.dials[p.dial + 1] = (g.dials[p.dial + 1] + 1) % 3
      if (!combination.every((v, i) => g.dials[i] === v)) return 'turn'
    }
    room.trial = null
    g.discoveries.add(p.unlock)
    return 'unlock'
  }
  h.vx = h.buffer = 0
  const names = sightsOf(g)
  const x = !p.look && g.restored ? (names.length - distant.length) * spacing : 0
  room.scope = { x, target: x, dir: 0, look: p.look, names }
  return 'scope'
}

export const sights = [
  'Whispering Pines',
  'Keeper’s Cabin',
  'Windmill',
  'Twilight Ruins',
  'Crystal Caverns',
]
export const spacing = 165
// The other landmarks, by the lands their pieces lie in. They come into reach once the dome turns.
export const landmarks = {
  overflow: 'Sunset Lake',
  samehill: 'Whispering Pines',
  thumbnail: 'Windmill',
  seam: 'Twilight Ruins',
  underside: 'Mirror Grotto',
  still: 'Moonlit Heights',
  deadair: 'Moonlight',
}
const wide = [...sights, ...Object.values(landmarks)]
// The old dome and the three cartridges each give the glass a different reach.
export const distant = ['marsh', 'harbour', 'deadair']
const far = distant.map((id) => landNamed(id).name)
const beyond = [...sights, ...far]
const all = [...wide, ...far]
export function sightsOf(g) {
  const turns = g.wild?.on(null, 'road/home-unfinished')
  if (g.restored) return turns ? all : beyond
  return turns ? wide : sights
}
/** Against its western stop it slips a notch. The third time it has gone all the way round. */
function pushed(g, scope, dir) {
  const stops = dir < 0 && scope.x < 1 && scope.target === 0
  scope.past = stops ? (scope.past ?? 0) + 1 : 0
  if (!stops) return
  scope.slip = 0.4
  if (scope.past >= 3) g.wild?.found.add('road/head')
}
export function panScope(g, input, dt) {
  if (input.use || input.drop || input.upTap) {
    g.room.scope = null
    return 'back'
  }
  const scope = g.room.scope
  if (scope.look) return
  const dir = Number(!!input.right) - Number(!!input.left)
  const end = (sightsOf(g).length - 1) * spacing
  // A tap selects a full view. A hold pans freely past it, then settles at the closest sight.
  if (dir && dir !== scope.dir) {
    pushed(g, scope, dir)
    scope.target = clamp(scope.target + dir * spacing, 0, end)
  }
  scope.dir = dir
  scope.slip = Math.max(0, (scope.slip ?? 0) - dt)
  if (dir) {
    scope.x = clamp(scope.x + dir * 145 * dt, 0, end)
    if ((scope.x - scope.target) * dir > spacing / 2) scope.target += dir * spacing
  } else {
    const delta = scope.target - scope.x
    scope.x += Math.abs(delta) < 0.25 ? delta : delta * 9 * dt
  }
}
export function roomName(room) {
  return room.scope === null || room.scope.look
    ? room.floor.name
    : (room.scope.names ?? wide)[Math.round(room.scope.x / spacing)]
}
