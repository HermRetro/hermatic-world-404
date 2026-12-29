import { wickBounds, wickHatch, workshop } from './living/lake.js'
import { marks, progress, livingHint } from './living/index.js'
import { keeps, proofs } from './hollows/paths.js'
import {
  restoreHollow,
  cageSave,
  restoreCage,
  explore,
  hint,
  opening,
  knock,
  cross,
  ledges,
} from './hollows/travel.js'
import { knot, swing, stride, grip } from './wilds/heights.js'
import { memories } from './wilds/cuts.js'
import {
  awaken,
  descendInto,
  deeper,
  current,
  mouthAt,
  open,
  recover,
  vent,
  footholds,
} from './wilds/under.js'
import { crack, fissure } from './journeys/below.js'
import { ceilingSave, returnLight } from './journeys/inverted.js'
import { dive, shoal, swim } from './journeys/river.js'
import { dryInk, releaseCarrier, restoreWalk, ski } from './journeys/motion.js'
import {
  panelKey,
  landing as houseLanding,
  embark,
  crossFloor,
  roomBounds,
  tend,
} from './life/household.js'
import { streetSave } from './towns/streets.js'
import { pages } from './life/journal.js'
import { ways, secretAt, illuminate } from './life/ways.js'
import { atTrap, chambers, reveal } from './life/buried.js'
import { dwellings, roomKey } from './life/places.js'
import { stopAt, visited, done } from './life/actions.js'
import { doorstep, enter, thresholdAt } from './life/places.js'
import { act, offer, rewards, tickLife } from './life/actions.js'
import { fair, hatch, restoredPlatform, fairBounds, flood, afloat, inPool } from './adventure/grounds.js'
import { tools, treasures, pocket, equip, suggestion, useTools, fly } from './adventure/tools.js'
import { discoveries, indoorAction, restoreHall } from './inside/rooms.js'
import { defaultMovement, heroSize, integrate } from '@hermretro/hermatic-engine/physics/collision'
import { clamp, lerp } from '@hermretro/hermatic-engine/core/math'
import { atOpening, climb, descend, drop, foothold } from './ascent.js'
import {
  carry,
  movingSurface,
  glide,
  handle,
  landOnPlatform,
  parkPlatforms,
  restorePlatform,
  takeLine,
  takeoff,
} from './traversal.js'
import { districtAt, districts, lake, spawn } from './routes.js'

const keepsakes = [
  ...marks,
  ...keeps,
  ...memories,
  fissure,
  returnLight,
  shoal,
  ...discoveries,
  ...[...districts.values()].flatMap((s) => s.journey?.keys ?? []),
  ...[...districts.values()].flatMap((s) => s.town?.houses.map((p) => 'met-' + p.id) ?? []),
  ...[...districts.values()].flatMap((s) => s.locals.map((r) => r.key)),
  ...[...districts.values()].flatMap((s) => s.town?.keys ?? []),
  ...treasures,
  ...rewards,
  ...ways.flatMap((w) => [w.mark, w.key + '-waiting']),
  ...chambers.flatMap((c) => [c.open, c.mark]),
  ...dwellings.filter((p) => p.screen).map(panelKey),
  ...dwellings.flatMap((p) => [roomKey(p), 'open-' + p.id, 'met-' + p.id]),
  ...[...districts.values()].flatMap((s) => stopAt(s).flatMap(([x]) => [visited(s, x), done(s, x)])),
  ...[...districts.values()].filter((s) => s.reach?.discovery).map((s) => s.id),
]
export const rate = 120
const dt = 1 / rate
const movement = { ...defaultMovement, coyoteTime: 0.095 }
const endMargin = 40
const key = 'hermretro.world404.walk.v1'
export const rideSeconds = { lift: 12, balloon: 18, train: 16, cart: 15, ferry: 19, winch: 3.6 }
const reducedDuration = 0.15
const smooth = (t) => t * t * (3 - 2 * t)

// Integrate a smooth rise in speed at either end. Most of the journey
// has a steady pace, with no lurch on departure or at the halfway point.
export function cruise(t) {
  const ramp = 0.18
  const end = Math.min(t, 1 - t)
  const v = end / ramp
  const distance = end < ramp ? ramp * v ** 3 * (1 - v / 2) : end - ramp / 2
  const u = distance / (1 - ramp)
  return t < 0.5 ? u : 1 - u
}

function stand(ground, x, dir = 1, y = ground.surface(x)) {
  return { x, y, dir, ground, vx: 0, vy: 0, lastFloor: y, buffer: 0, landing: 0 }
}

// The collision solver supports the whole boot on a solid ledge. A
// previous walk can also have ended where there is now masonry. Restore
// onto the highest overlapping solid, never inside it or into a cellar.
function footing(site, x, foot) {
  let ground = site?.floor
  for (const obstacle of site?.obstacles ?? []) {
    if (x < obstacle.left - heroSize.half || x > obstacle.right + heroSize.half) continue
    for (const w of obstacle.pieces) {
      const pad = w.solid ? heroSize.half - 0.001 : 0
      if (x < w.left - pad || x > w.right + pad || (!w.solid && foot !== w.id)) continue
      if (w.top < ground.surface(x)) ground = w
    }
  }
  return ground
}

// Retired walks now follow the local terrain. Preserve the district,
// exploration history and time of day for their former occupants.
const removedWalks = new Map([
  ['root', ['Taproot']],
  ['overflow', ['Pocket Forest']],
])

export function wander(storage = undefined) {
  // The old campfire journal belongs to the old world. Never rewrite it or
  // confuse its coordinates and carried objects with a walk in this one.
  let save
  try {
    save = JSON.parse(storage?.getItem(key) ?? 'null')
  } catch {
    // A private window can still walk the whole world.
  }
  const seen = new Set(Array.isArray(save?.seen) ? save.seen.filter((id) => districts.has(id)) : [])
  const site = districts.get(save?.id)
  const saved = restoreHall(site, save)
  const branch = saved ? null : site?.walks.find((w) => w.trail === save.trail)
  let x = site && Number.isFinite(save.x) ? site.left + save.x : NaN
  if (saved) x = saved.x
  // A former boarding point can be just beyond the shortened end of a
  // walkway. Keep that save on its own deck, clear of the broken edge.
  if (
    branch &&
    (save.foot === branch.id || save.foot === 'slope') &&
    x >= site.left &&
    x < site.right &&
    (x < branch.left || x > branch.right)
  )
    x = clamp(x, branch.left + 12, branch.right - 12)
  const threshold = doorstep(site, save, x)
  const ledge =
    save?.foot === 'shelf'
      ? site?.shelves.find((w) => x >= w.left && x <= w.right)
      : save?.foot === 'step'
        ? site?.steps
            .flatMap((f) => f.steps)
            .find((w) => w.trail === branch?.trail && x >= w.left && x <= w.right)
        : null
  const perch = site && foothold(site, save, x)
  if (perch) x = clamp(x, perch.left, perch.right)
  const moving = restorePlatform(site, save, x)
  const landing =
    recover(site, save, x) ??
    ceilingSave(site, save, x) ??
    restoreWalk(site, save, x) ??
    streetSave(site, save, x) ??
    secretAt(site, save, x) ??
    restoredPlatform(site, save, x)
  const internal = restoreHollow(site, save)
  if (internal) x = save.x
  const ground =
    internal ??
    threshold ??
    saved?.ground ??
    perch ??
    ledge ??
    landing ??
    branch ??
    moving ??
    footing(site, x, save?.foot)
  const resume =
    !!internal ||
    (site &&
      Number.isFinite(x) &&
      (!save.trail ||
        saved ||
        threshold ||
        landing ||
        moving ||
        branch ||
        perch ||
        (save.foot && removedWalks.get(site.id)?.includes(save.trail))) &&
      (perch || ground.solid || (x >= ground.left && x <= ground.right)) &&
      x < site.right &&
      x >= site.path.left + endMargin &&
      x <= site.path.right - endMargin &&
      (!branch?.below ||
        ((branch.west || x >= branch.left + 12) &&
          (branch.east ||
            x <= branch.right - 12 ||
            (branch === site.wick?.hollow &&
              Array.isArray(save.finds) &&
              save.finds.includes('wick-ebb'))))))
  const hero = resume ? stand(ground, x, save.dir === -1 ? -1 : 1) : stand(lake.floor, spawn)
  const here = hero.ground.site
  // Height is stored in the lower district’s coordinates, even when the
  // traveller came from above and hasn’t set foot in that district yet.
  if (!hero.ground.climb && !hero.ground.hollow) seen.add(here.id)
  const home = hero.ground.house
  const game = {
    drained: !!save?.drained,
    flow: null,
    hollow: hero.ground.hollow ?? null,
    piston: restoreCage(hero.ground, save?.cage),
    iris: null,
    skip: null,
    print: 0,
    aside: null,
    greeting: null,
    misprint: null,
    under: hero.ground.cut?.id ?? null,
    swing: null,
    offRope: 0,
    coast: 0,
    launch: false,
    shaft: null,
    room: home
      ? { place: home, floor: hero.ground, outside: home.x, lower: hero.ground.cave ?? null }
      : null,
    doorTime: 0,
    speech: null,
    activity: null,
    finds: new Set(keepsakes.filter((k) => Array.isArray(save?.finds) && save.finds.includes(k))),
    foundAt: {},
    equipped: null,
    selectedAt: -10,
    echo: null,
    beam: null,
    flying: false,
    releaseKite: false,
    reading: false,
    page: null,
    site: here,
    seen,
    hero,
    started: !!resume,
    night: !!save?.night,
    reduced: false,
    trip: null,
    cable: null,
    reel: null,
    rotation: resume && moving && moving.id !== 'carrier' ? save.rotation : 0,
    bounce: null,
    climb: hero.ground.climb ?? null,
    landing: null,
    trail: hero.ground.trail ?? '',
    checkpoint: { ground: hero.ground, x: hero.x, y: hero.y },
    time: 0,
    stride: 0,
    warp: 0,
    storage,
    warning: 0,
    saved: false,
  }
  // A saved position on a former shelf may now lie inside a closed alcove.
  if (home && !game.room.lower) {
    const bounds = roomBounds(game)
    hero.x = game.checkpoint.x = clamp(hero.x, bounds.left, bounds.right)
  }
  if (
    game.hollow === 'past' &&
    [1, 2].includes(save.print) &&
    !game.finds.has('letterpress') &&
    ['night-parcel', 'negative-print', ...proofs].every((k) => game.finds.has(k))
  )
    game.print = save.print
  const held = tools.filter((id) => game.finds.has(id))
  game.equipped = held.includes(save?.equipped) ? save.equipped : (held[0] ?? null)
  return game
}

export function saveWalk(g) {
  const h = g.hero
  if (!g.started || !g.storage) return
  // A ride can start far from the last checkpoint. A closed window
  // returns to the departure platform even if the passenger was airborne.
  const position = h.ground && !g.room?.flight ? h : g.checkpoint
  const { ground, x } = g.trip?.from ?? position
  const site = ground.site
  try {
    const previous = JSON.parse(g.storage.getItem(key) ?? 'null')
    if (Array.isArray(previous?.finds))
      for (const id of previous.finds) if (keepsakes.includes(id)) g.finds.add(id)
    if (Array.isArray(previous?.seen))
      for (const id of previous.seen) if (districts.has(id)) g.seen.add(id)
  } catch {
    // A damaged walk can be replaced without affecting the campfire journal.
  }
  try {
    g.storage.setItem(
      key,
      JSON.stringify({
        id: site.id,
        drained: g.drained || undefined,
        hollow: ground.hollow,
        cage: cageSave(g, ground),
        print: ground.hollow === 'past' && g.print < 3 ? g.print || undefined : undefined,
        x: ground.hollow ? x : clamp(x - site.left, 0, site.right - site.left - 1),
        dir: h.dir,
        night: g.night,
        seen: [...g.seen],
        finds: [...g.finds],
        equipped: g.equipped,
        trail: ground.trail,
        foot: ground.id,
        house: ground.house?.id,
        rest: ground.rest,
        index: movingSurface(ground) ? ground.index : undefined,
        rotation: movingSurface(ground) ? ground.time : undefined,
      }),
    )
    g.saved = true
  } catch {
    if (g.saved !== false || !g.warning) g.warning = 3.6
    g.saved = false
  }
}

export function returnToPath(g) {
  const { ground, x, y } = g.checkpoint
  g.reading = false
  g.page = null
  g.activity = g.speech = null
  g.doorTime = 0
  g.flying = g.releaseKite = false
  g.trip = null
  g.cable = null
  g.hollow = ground.hollow ?? null
  g.skip = g.iris = g.aside = g.greeting = null
  g.under = ground.cut?.id ?? null
  g.shaft = null
  g.swing = null
  g.launch = false
  g.coast = 0
  g.reel = null
  g.bounce = null
  if (movingSurface(ground) && ground.id !== 'carrier') g.rotation = ground.time
  g.climb = ground.climb ?? null
  g.hero = stand(ground, x, 1, y)
  if (g.room) {
    g.room.flight = null
    g.room.floor = ground
    g.room.place = ground.house
    g.room.lower = ground.cave ?? null
  }
  parkPlatforms(g)
  g.site = ground.site
  g.trail = ground.trail ?? ''
  g.warp++
  saveWalk(g)
}

// This is the only place where a target is chosen. A key held on the
// approach, a jump overhead or a ride passing the landing cannot board.
export function contact(g) {
  const h = g.hero
  if (g.room || g.hollow || g.under || !h.ground || g.trip || g.climb) return null
  return (
    g.site.stops.find(
      (s) =>
        s.ground === h.ground &&
        (s.climb ? atOpening(s, h.x) : Math.abs(s.x - h.x) <= (s.site === s.to.site ? 23 : 33)),
    ) ??
    handle(g) ??
    null
  )
}

export function upward(stop) {
  // Same-level crossings follow their actual boarding heights. This keeps
  // Up on the return from the lower tide pier after charting both shores
  // at sea level.
  const rise = stop.site.path.row - stop.to.site.path.row
  return rise === 0 ? stop.to.y < stop.y : rise > 0
}

// Both desktop players and the atlas use the same key at a landing.
// Keep narrow steps clear. A full-width shelf needs a deliberate drop.
export function prompt(g) {
  if (g.iris || g.page != null) return
  if (g.hollow || opening(g)) return hint(g)
  if (g.room?.flight || g.page != null || g.doorTime > 0 || g.trip || g.cable) return
  if (g.under) {
    const exit = vent(g, current(g))
    if (exit) return { key: 'W', name: exit.ground.trail ?? exit.site.name, up: true }
    return
  }
  if (g.swing) return { key: 'Space', name: 'Release', up: true }
  if (knot(g)) return { key: 'W', name: 'Swing', up: true }
  if (g.hero.ground?.spring) return { key: 'W + Space', name: 'Spring', up: true }
  if (!g.reading) {
    const gate = thresholdAt(g)
    if (gate) return { key: 'E', name: g.room ? 'Go outside' : gate.place.name, up: true }
    // The Sounding opens beside the fishing nets. While the boots are
    // on the visible grate, give its descent precedence over a nearby
    // invitation. Keep an active line available until it is reeled in.
    const grate = !g.room && !g.activity && mouthAt(g)
    if (grate && Math.abs(grate.x - g.hero.x) <= 19 && open(g, grate.cut, grate))
      return { key: 'S', name: grate.cut.name, up: false }
    const choice = offer(g)
    if (choice) return { key: 'E', name: choice.name, up: true }
    if (atTrap(g) && g.finds.has(g.room.place.cave.open))
      return { key: 'S', name: g.room.place.cave.name, up: false }
    if (g.room) return houseLanding(g)
  }
  const target = indoorAction(g) ?? pocket(g)
  if (target) return { key: 'E', name: target.name, up: true }
  const nearby = !g.room && !g.reading && livingHint(g)
  if (nearby) return nearby
  if (g.climb && g.hero.ground?.wide) return { key: 'S', name: g.climb.name, up: false }
  const stop = contact(g)
  if (!stop) {
    const p = mouthAt(g)
    if (p && open(g, p.cut, p)) return { key: 'S', name: p.cut.name, up: false }
    return suggestion(g)
  }
  const up = upward(stop)
  return { key: stop.climb ? (up ? 'Space' : 'S') : 'E', name: stop.name, up }
}

function board(g, from) {
  const h = g.hero
  const approach = Math.abs(from.x - h.x) / 172
  const speed = from.kind === 'wind' ? 153 : 132
  const length = rideSeconds[from.kind] ?? Math.hypot(from.y - from.to.y, from.x - from.to.x) / speed
  const duration = g.reduced ? reducedDuration : length
  g.trip = { from, start: h.x, approach, duration, age: 0, progress: 0, reduced: g.reduced }
  h.vx = h.vy = h.buffer = 0
  saveWalk(g)
}

function travel(g) {
  const trip = g.trip
  const { from, start, approach, duration } = trip
  const { to } = from
  const h = g.hero
  trip.age += dt
  if (trip.age < approach) {
    h.x = lerp(start, from.x, trip.age / approach)
    h.y = h.lastFloor = h.ground.surface(h.x)
    h.dir = Math.sign(from.x - start)
    g.stride += 172 * dt
    return
  }
  // A shortened trip is a change of viewpoint. Keep the departure in
  // frame until arrival, even when a path spans several screen heights.
  // Turning on reduced motion during a ride also ends the long pan.
  trip.reduced ||= g.reduced
  if (trip.reduced && trip.age - approach < reducedDuration) return
  const p = trip.reduced ? 1 : clamp((trip.age - approach) / duration, 0, 1)
  const progress = rideSeconds[from.kind] ? cruise(p) : smooth(p)
  trip.progress = progress
  if (from.site === to.site) {
    const x = lerp(from.x, to.x, progress)
    h.x = x
    h.y = h.lastFloor = lerp(from.y, to.y, progress)
  } else {
    h.x = from.x
    if (from.kind !== 'lift') h.dir = from.exit
  }
  if (p < 1) return
  if (from.ground.inverted || to.ground.inverted) h.dir *= -1
  g.hero = stand(to.ground, to.x, h.dir)
  g.trip = null
  if (trip.reduced || from.site !== to.site) g.warp++
  arrive(g, to.site)
  return 'arrive'
}

function arrive(g, site) {
  g.site = site
  // An interior landing can belong to the far side of the pass. Only
  // actually stepping outside charts that district.
  if (!g.hollow) g.seen.add(site.id)
  const h = g.hero
  g.trail = h.ground.trail ?? ''
  g.checkpoint = { ground: h.ground, x: h.x }
  saveWalk(g)
}

// The roadway is a roof only where a gallery actually cuts through the
// bank. Its ends are filled by the two abutments. A second press is
// required to leave the floor of that gallery for the one below.
function galleryBelow(ground, x) {
  return ground.site.walks.find((w) => {
    if (!w.below || w.support !== ground || x <= w.left + 35 || x >= w.right - 35) return false
    if (w.fracture != null)
      return crack(w, x) || Math.abs(x - w.mouth) < 44 || Math.abs(x - w.right + 44) < 28
    return !w.bay || w.bay.bridges.some(([left, right]) => x >= left && x < right)
  })
}

function stepDown(g) {
  const h = g.hero
  const { ground, x, y } = h
  if (!ground || ground.solid || ground.inverted) return
  if (g.room) {
    if (!g.room.lower && ground !== g.room.place.floors[0]) return
    if (ground === g.room.place.floors[0]) {
      if (!atTrap(g)) return
      const c = g.room.place.cave
      g.room.lower = c
      g.trail = c.name
      g.finds.add(c.open)
      saveWalk(g)
    }
    if (ground === g.room.lower?.bed) return
    g.checkpoint = { ground, x }
    h.dropping = true
    drop(h)
    return
  }
  if (wickHatch(g)) {
    g.checkpoint = { ground, x }
    g.trail = workshop
    h.dropping = true
    drop(h)
    return
  }
  if (hatch(g) || g.trail === fair) {
    if (g.trail === fair && ['midway', 'sluice', 'conduit'].includes(ground.id)) return
    g.checkpoint = { ground, x }
    g.trail = fair
    h.dropping = true
    drop(h)
    return
  }
  if (dive(ground, x)) {
    g.checkpoint = { ground, x }
    h.dropping = true
    drop(h)
    return
  }
  const lower = galleryBelow(ground, x)
  if (crack(lower, x) && !g.finds.has(fissure)) {
    g.finds.add(fissure)
    g.foundAt[fissure] = g.time
    saveWalk(g)
  }
  if ((ground === g.site.floor || ground.below) && !lower) return
  const base = lower ?? ground.support ?? g.site.floor
  if (base.surface(x) - y < 2) return
  g.checkpoint = { ground, x }
  h.dropping = true
  if (ground.id === 'carrier') releaseCarrier(g, ground)
  drop(h)
}

// A drop releases only the current surface. A second shelf below it
// catches the player even if Down is still held.
function landingSurfaces(g) {
  if (g.hollow) return ledges(g)
  const {
    hero: h,
    site: { path },
  } = g
  if (g.room) {
    const floors = g.room.lower?.geometry ?? [g.room.floor]
    return h.dropping ? floors.filter((w) => w !== g.checkpoint.ground) : floors
  }
  if (g.under) return footholds(g, current(g))
  const shapes = path.geometry.filter((w) => !w.secret || g.finds.has(w.secret))
  for (const w of g.site.highways) if (!w.secret || g.finds.has(w.secret)) shapes.push(w)
  const water = flood(g)
  if (water)
    return shapes.filter(
      (w) => (!h.dropping || w !== g.checkpoint.ground) && (w.trail !== fair || w.top < water.top),
    )
  if (h.dropping) {
    const released = g.checkpoint.ground
    return shapes.filter((w) => w !== released)
  }
  return movingSurface(h.ground) ? [...shapes, h.ground] : shapes
}

// The camera uses the same one-way platforms as the falling body.
// A released deck must not block the view of the approach underneath.
export function landingBelow(g, sign) {
  const { hero: h, climb } = g
  if (g.shaft) return 0
  const shapes =
    sign < 0
      ? g.finds.has(g.site.town.gate)
        ? g.site.ceiling.walks
        : [g.site.ceiling.deck]
      : (climb?.geometry ?? landingSurfaces(g))
  let distance = Infinity
  for (const w of shapes) {
    if (h.x < w.left || h.x > w.right) continue
    const gap = sign * ((w.surface ? w.surface(h.x) : w.top) - h.y)
    if (gap >= 0) distance = Math.min(gap, distance)
  }
  return distance
}

// Only gravity changes sign. Use the ordinary movement solver in the
// ceiling's coordinates, then put the feet back into world coordinates
// for the camera, checkpoints, map and both exits.
export function onCeiling(g) {
  const ceiling = g.site.ceiling
  return !g.room && ceiling && ceiling.deck.trail === g.trail ? ceiling : null
}

function ceilingStep(g, ceiling, input) {
  const h = g.hero
  const prev = h.ground
  const active = g.finds.has(g.site.town.gate)
  const ground = prev && ceiling.geometry[ceiling.walks.indexOf(prev)]
  const dropThrough = input.drop && prev && prev !== ceiling.deck
  const local = {
    ...h,
    y: -h.y,
    vy: -h.vy,
    lastFloor: -h.lastFloor,
    ground,
  }
  if (dropThrough) drop(local)
  const shapes = active ? ceiling.geometry : [ceiling.geometry[0]]
  integrate(local, input, dt, shapes, ceiling, null, movement)
  g.stride += Math.abs(local.x - h.x)
  Object.assign(h, local, {
    y: -local.y,
    vy: -local.vy,
    lastFloor: -local.lastFloor,
    ground: local.ground && ceiling.walks[ceiling.geometry.indexOf(local.ground)],
  })
  if (prev && !h.ground) return dropThrough ? undefined : 'jump'
  if (!prev && h.ground) {
    if (h.ground === ceiling.roofs.at(-1)) g.finds.add(returnLight)
    g.landing = { site: g.site, x: h.x, y: h.y, at: g.time, inverted: true }
    g.checkpoint = { ground: h.ground, x: h.x }
    saveWalk(g)
    return 'land'
  }
}

// Quiet overlooks can also be discovered simply by taking a long look.
// Run with other discoveries so the unlock is saved before the first jump.
function listen(g, input) {
  const d = g.site.town?.device
  if (
    d?.kind !== 'still' ||
    g.finds.has(d.gate) ||
    g.hero.ground !== d.ground ||
    Math.abs(g.hero.x - d.x) >= 24 ||
    g.room ||
    input.left ||
    input.right ||
    input.jump ||
    input.drop
  ) {
    g.listening = 0
    return
  }
  g.listening = (g.listening ?? 0) + dt
  if (g.listening > 1.2) return act(g, { kind: 'restore', key: d.gate, text: d.text })
}

export function step(g, input) {
  if (g.page != null) {
    if (input.journal || input.use) g.page = null
    else if (input.turn) {
      const n = pages(g).length
      g.page = (g.page + input.turn + n) % n
    }
    return
  }
  if (input.journal && g.started && !g.trip && !g.cable && !g.reading && !g.doorTime) {
    g.page = 0
    return 'card'
  }
  g.time += dt
  g.warning = Math.max(0, g.warning - dt)
  if (input.use) {
    const p = opening(g)
    if (p) knock(g, p)
  }
  if (g.iris) return cross(g, dt, stand, arrive)
  if (g.hollow) return explore(g, input, dt, arrive, saveWalk)
  if (g.doorTime > 0) {
    g.doorTime = g.reduced ? 0 : Math.max(0, g.doorTime - dt)
    return
  }
  if (g.room) {
    tend(g, dt)
    if (g.room.flight) {
      if (crossFloor(g, input, dt)) {
        arrive(g, g.site)
        return 'arrive'
      }
      return
    }
    const stop = houseLanding(g)
    if (stop && !input.jump && !input.use && (stop.up ? input.upTap : input.drop)) {
      embark(g, stop)
      saveWalk(g)
      return
    }
  }
  if (!g.reading && tickLife(g, input, dt)) {
    if (input.use || !g.activity) {
      g.activity = null
      arrive(g, g.site)
      return 'land'
    }
    return
  }
  if (input.card && g.finds.has('card') && !g.trip && !g.climb && !g.cable) {
    g.reading = !g.reading
    return 'card'
  }
  if (g.reading) {
    if (input.use) {
      g.reading = false
      return
    }
    if (!(input.left || input.right || input.jump || input.drop)) return
    g.reading = false
  }
  g.flying = false
  if (g.cable) return glide(g, input, dt)
  if (swing(g, input, dt)) return input.jump ? 'jump' : undefined
  if (g.trip) return travel(g)
  if (g.climb) {
    const event = climb(g, input, dt, movement)
    const h = g.hero
    if (event === g.climb.top || event === g.climb.bottom) {
      const x = h.x + (event === g.climb.top ? g.climb.dx : 0)
      g.hero = stand(event.ground, x, h.dir)
      g.climb = null
      arrive(g, event.site)
      return 'arrive'
    }
    if (event === 'land') {
      g.landing = { site: g.site, x: h.x, y: h.y, dir: h.dir, at: g.time }
      g.checkpoint = { ground: h.ground, x: h.x, y: h.y }
      saveWalk(g)
    }
    return event
  }
  if (!g.started) {
    if (!(input.left || input.right || input.jump || input.use || input.upTap || input.drop)) return
    g.started = true
  }
  if (g.under) return deeper(g, current(g), dt, input, arrive, saveWalk)
  if (input.use) {
    const gate = thresholdAt(g)
    if (gate) {
      const event = enter(g, gate)
      g.speech = g.activity = g.echo = g.beam = null
      arrive(g, g.site)
      return event
    }
    const choice = offer(g)
    if (choice) {
      const event = act(g, choice)
      saveWalk(g)
      return event
    }
    const target = !g.room && (indoorAction(g) ?? pocket(g))
    if (target) {
      const { action } = target
      g.finds.add(action)
      g.foundAt[action] = g.time
      if (action === 'card') g.reading = true
      if (tools.includes(action)) equip(g, action)
      saveWalk(g)
      return action
    }
  }
  if (input.use || input.upTap || input.drop) {
    const stop = contact(g)
    if (stop?.climb) {
      if (stop === stop.climb.top && input.drop && !input.jump) {
        descend(g, stop.climb)
        saveWalk(g)
        return
      }
    } else if (stop?.kind === 'cable') {
      if (!input.use && !input.upTap) return
      takeLine(g, stop)
      saveWalk(g)
      return 'cable'
    } else if (stop && (input.use || (upward(stop) ? input.upTap : input.drop && !stop.vista))) {
      board(g, stop)
      return stop.kind
    } else if (!stop?.climb && input.drop && !input.jump && !input.use) {
      if (!g.room && descendInto(g, input)) {
        saveWalk(g)
        return deeper(g, current(g), dt, input, arrive, saveWalk)
      }
      stepDown(g)
    }
  }

  const count = g.finds.size
  if (!g.room) dryInk(g)
  const listened = listen(g, input)
  const event = useTools(g, input) ?? listened
  progress(g, dt)
  awaken(g, dt)
  const latent = illuminate(g)
  if (latent) {
    g.finds.add(latent)
    g.foundAt[latent] = g.time
  }
  if (g.room && reveal(g) && g.room.place.cave.clue !== 'down') {
    const key = g.room.place.cave.open
    g.finds.add(key)
    g.foundAt[key] = g.time
  }
  if (count !== g.finds.size) saveWalk(g)
  const ceiling = onCeiling(g)
  if (ceiling) return ceilingStep(g, ceiling, input)
  const h = g.hero
  if (!g.room) carry(g, dt)
  const prev = h.ground
  const before = h.y
  const x = h.x
  const path = g.site.path
  // A lower gallery has solid abutments. Walking off a high one lands on the
  // same continuous road. The jump arc fits under the deck without a head hit.
  const gallery = h.dropping
    ? (galleryBelow(g.checkpoint.ground, g.checkpoint.x) ??
      (g.checkpoint.ground.support?.below && g.checkpoint.ground.support))
    : g.trail && g.site.walks.find((w) => w.below && w.trail === g.trail)
  const bounds =
    g.room?.lower ??
    (g.room ? roomBounds(g) : null) ??
    wickBounds(g, gallery) ??
    fairBounds(g, gallery) ??
    (gallery
      ? { left: (gallery.west ?? gallery).left + 12, right: (gallery.east ?? gallery).right - 12 }
      : { left: path.left + endMargin, right: path.right - endMargin })
  const geometry = landingSurfaces(g)
  const water = afloat(g)
  const pace = stride(g, input, ski(h, input, dt, movement), dt)
  const beforeFlight = g.finds.size
  const impulse = fly(g, input, takeoff(g, input, pace, dt), dt)
  if (g.finds.size !== beforeFlight) saveWalk(g)
  // A tap releases all of the tension in a spring. Steering still works
  // throughout the ascent. Normal jumps retain variable height.
  const launched = g.bounce?.rising
  integrate(
    h,
    launched || g.launch ? { ...input, held: true } : input,
    dt,
    geometry,
    bounds,
    water,
    impulse,
  )
  grip(g, input, geometry)
  inPool(g)
  if (water?.seam != null && swim(g, water)) saveWalk(g)
  if (water) {
    h.dropping = false
    h.coyote = 0
  }
  if (launched && h.vy >= 0) g.bounce.rising = false
  if (prev?.id === 'carrier' && h.ground !== prev) releaseCarrier(g, prev)
  if (movingSurface(prev) && !h.ground) g.checkpoint = { ground: prev, x }
  if (!g.room) landOnPlatform(g, before, dt)
  g.stride += Math.abs(h.x - x)
  const site = g.room ? g.site : districtAt(path, h.x)
  if (site !== g.site) {
    g.site = site
    g.seen.add(site.id)
  }
  if (h.ground) {
    // A quiet lookout changes its surroundings when reached on foot.
    // Passing underneath or flying past leaves it undisturbed.
    if (g.room) {
      g.room.floor = h.ground
      g.room.place = h.ground.house
      g.room.lower = h.ground.cave ?? null
    }
    const reach = !g.room && site.reach
    if (
      reach?.discovery &&
      !g.finds.has(site.id) &&
      Math.abs(h.x - site.left - reach.left - reach.focus) <= 36 &&
      (reach.trail ? h.ground.trail === reach.trail : h.ground === site.floor)
    ) {
      g.finds.add(site.id)
      g.foundAt[site.id] = g.time
      saveWalk(g)
    }
    const opened = h.ground.opens
    if (opened && !g.finds.has(opened)) {
      g.finds.add(opened)
      g.foundAt[opened] = g.time
      const pair = site.journey?.twins
      if (pair?.includes(opened) && pair.every((key) => g.finds.has(key))) {
        g.finds.add('folded-hill')
        g.foundAt['folded-hill'] = g.time
      }
      saveWalk(g)
    }
    if (h.ground.climb) g.climb = h.ground.climb
    const trail = h.ground.trail ?? ''
    if (
      h.dropping ||
      trail !== g.trail ||
      (trail && h.ground !== prev) ||
      (h.ground.material && h.ground !== prev) ||
      h.ground.site !== g.checkpoint.ground.site ||
      (h.ground.id === 'step' && h.ground !== prev)
    )
      arrive(g, h.ground.site)
    h.dropping = false
    if (!prev) {
      if (movingSurface(h.ground)) g.checkpoint = { ground: h.ground, x: h.x }
      g.landing = { site, x: h.x, y: h.y, dir: h.dir, at: g.time }
      if (!event && h.ground.opens && site.id === 'crystal-caverns') return 'chime'
      return event ?? 'land'
    }
  } else if (prev && h.vy < 0) return event ?? 'jump'
  return event
}

export function startOver(g) {
  const next = wander()
  next.warp = g.warp + 1
  next.storage = g.storage
  try {
    g.storage?.removeItem(key)
  } catch {
    next.warning = 3.6
  }
  return next
}
