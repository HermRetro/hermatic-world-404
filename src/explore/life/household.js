import { route, benchTime, jobFor } from './rounds.js'
import { shopBounds } from '../towns/streets.js'

// Positions shared by the keeper's sprite, conversation and speech bubble.
// The work cycle pauses when a visitor is close enough to talk.
export function keeperAt(g, p) {
  const plan = route(g, p)
  if (plan?.shift) return plan.shift
  const time = plan?.time ?? g.room?.workTime ?? 0
  const span = Math.abs(p.errand - p.keeper),
    duration = span / 36
  const wait = benchTime(p)
  const phase = time % (wait + 3 + duration * 2)
  const motion = phase < wait ? 0 : phase < wait + duration ? 1 : phase < wait + duration + 3 ? 0 : -1
  const part = Math.max(
    0,
    Math.min(1, (phase - wait) / duration, (wait + 3 + duration * 2 - phase) / duration),
  )
  // Ease into the turn, keeping the same arrival time and contact point.
  const eased = part * part * (3 - 2 * part)
  const x = Math.round(p.keeper + (p.errand - p.keeper) * (0.48 * part + 0.52 * eased))
  return {
    x,
    motion: motion * Math.sign(p.errand - p.keeper),
    away: part === 1,
    returning: phase >= wait + duration + 3,
    work: phase < wait ? phase : phase - wait - duration,
    step: Math.floor(Math.abs(x - p.keeper) / 4) % 4,
  }
}

export function tend(g, dt) {
  const r = g.room
  if (!r || r.lower || g.reduced) return
  const p = r.place
  if (r.shift !== p.id) {
    r.shift = p.id
    r.workTime = 0
  }
  if (jobFor(g, p)) return
  const { x } = keeperAt(g, p)
  const busy =
    g.speech?.at === p.x + x || (Math.abs(g.hero.x - p.x - x) < 52 && Math.abs(g.hero.y - p.y) < 47)
  if (!busy) r.workTime += dt
}

export const panelKey = (p) => 'alcove-' + p.id
const panels = {
  reeds: ['Lift the drying mat', false],
  silk: ['Draw the silk aside', false],
  clock: ['Slide the clock aside', true],
  roots: ['Part the roots', true],
  shelves: ['Slide the bookcase', true],
  steam: ['Open the sluice', true],
  paper: ['Unfold the margin', true],
  velvet: ['Step backstage', true],
}
export function unsealed(g, p) {
  return !p.screen || g.finds.has(panelKey(p)) || g.finds.has('parcel-' + p.id)
}
export function canUncover(g, p) {
  return p.screen && (!panels[p.screen[1]][1] || g.finds.has('open-' + p.id))
}
export function screenAction(g, p) {
  if (unsealed(g, p) || g.hero.ground !== p.findFloor) return
  const [edge, kind] = p.screen
  if (!canUncover(g, p)) return
  const [name] = panels[kind]
  if (Math.abs(g.hero.x - p.x - edge) <= 41) return { kind: 'uncover', name, p }
}
export function panelProgress(g, p) {
  if (!unsealed(g, p)) return 0
  const at = g.foundAt[panelKey(p)]
  return g.reduced || at == null ? 1 : Math.min(1, (g.time - at) / 0.58)
}

export function roomBounds(g) {
  const { place: p, floor } = g.room
  if (p.town) return shopBounds(g, p)
  if (!p.screen || floor !== p.findFloor) return floor
  const [edge] = p.screen
  const side = Math.sign(edge)
  const wall = p.x + edge - side * 12
  const f = panelProgress(g, p)
  return side > 0
    ? { left: floor.left, right: wall + (floor.right - wall) * f }
    : { left: wall + (floor.left - wall) * f, right: floor.right }
}

// Store the flight by index so a snapshot contains no cyclic geometry.
// Only a fresh vertical press at a landing starts a crossing. A second
// press in the opposite direction retraces the exact same treads.
export function landing(g) {
  const r = g.room
  if (!r || r.lower || r.flight || !g.hero.ground || g.reading || g.doorTime > 0) return
  const p = r.place
  const x = g.hero.x - p.x
  for (const [i, l] of p.levels.entries()) {
    if (g.hero.ground === p.floors[i] && Math.abs(x - l.from) <= 23)
      return { i, dir: 1, key: 'W', up: true, name: l.name }
    if (g.hero.ground === p.floors[i + 1] && Math.abs(x - l.to) <= 23)
      return { i, dir: -1, key: 'S', up: false, name: i ? p.levels[i - 1].name : 'Downstairs' }
  }
}
export const isLift = (l) => l.from === l.to
export function position(l, f) {
  if (isLift(l)) return l.from
  const k = l.kind === 'spiral' ? 0.5 - 0.5 * Math.cos(Math.PI * f) : f
  return l.from + (l.to - l.from) * k
}

export function embark(g, stop) {
  const { i, dir } = stop
  const r = g.room
  const h = g.hero
  const l = r.place.levels[i]
  const entry = dir > 0 ? l.from : l.to
  g.checkpoint = { ground: h.ground, x: h.x, y: h.y }
  r.flight = { i, dir, f: dir > 0 ? 0 : 1, approach: entry + r.place.x - h.x }
  h.vx = h.vy = h.buffer = h.landing = h.coyote = 0
  g.activity = g.speech = null
}
export function crossFloor(g, input, dt) {
  const { flight, place: p } = g.room
  const { i } = flight
  const l = p.levels[i],
    h = g.hero
  const low = p.floors[i],
    high = p.floors[i + 1]
  const rise = low.top - high.top
  if (input.upTap) flight.dir = 1
  if (input.drop) flight.dir = -1
  const old = h.x
  if (Math.abs(flight.approach) > 0.001) {
    const step = Math.sign(flight.approach) * Math.min(Math.abs(flight.approach), 128 * dt)
    h.x += step
    flight.approach -= step
  } else {
    const length = Math.hypot(l.to - l.from, rise)
    const speed = isLift(l) ? 81 : l.kind === 'ramp' ? 156 : 125
    const f = (flight.f = Math.min(1, Math.max(0, flight.f + (flight.dir * dt * speed) / length)))
    h.x = p.x + position(l, f)
    h.y = h.lastFloor = low.top - rise * (isLift(l) ? f * f * (3 - 2 * f) : f)
    if (f === 0 || f === 1) {
      h.ground = g.room.floor = f ? high : low
      h.y = h.lastFloor = h.ground.top
      h.vx = 0
      g.room.flight = null
      return true
    }
  }
  h.vx = (h.x - old) / dt
  if (h.vx) h.dir = Math.sign(h.vx)
  g.stride += Math.abs(h.x - old)
  return false
}
