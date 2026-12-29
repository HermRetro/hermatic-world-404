import { advance, carrier, catchCarrier } from './journeys/motion.js'
import { axle, fair, gondola, waterline } from './adventure/grounds.js'
import { clamp, lerp } from '@hermretro/hermatic-engine/core/math'
import { defaultMovement } from '@hermretro/hermatic-engine/physics/collision'

const { sin, cos, PI } = Math

// These stay in the playable room. All dimensions use the local road,
// including the eaves of the mill and the teeth of the clock.
export function routesThrough(districts) {
  function spring(id, at, rise, kind, radius = 32, trail) {
    const site = districts.get(id)
    site.spring = {
      x: site.left + at,
      radius,
      ground: site.walks.find((w) => w.trail === trail) ?? site.floor,
      kind,
      jumpSpeed: Math.sqrt(2 * defaultMovement.gravity * rise),
    }
  }
  spring('shore', 321, 246, 'blowhole', 35, 'Salt Cove')
  spring('marsh', 901, 241, 'lily', 24)
  spring('canopy', 1288, 269, 'leaf')
  spring('ember', 727, 201, 'cap')
  spring('root', 155, 188, 'cap')

  function wheel(id, at, y, r, rate) {
    const site = districts.get(id)
    site.wheel = { site, x: site.left + at, y, r, rate }
  }
  wheel('clockwork', 1555, -12, 55, 0.77)
  wheel('amber', 666, -166, 54, -0.66)

  // The first and last rays sweep within jumping distance of the two
  // banks. A missed transfer always lands on the road underneath.
  const sky = districts.get('cloud')
  const { left, y } = sky.reach
  sky.school = [
    [510, -119],
    [660, -145],
    [807, -182],
    [954, -192],
    [1104, -179],
    [1254, -157],
  ].map(([x, h]) => ({ x: sky.left + left + x, y: y + h }))

  // A hanging handle on the high post. The carrier descends under its
  // own weight. Lean against it to brake, or pull back up the line.
  function line(id, name, a, b, high, low, sag, destination) {
    const site = districts.get(id)
    const ground = (x) =>
      site.obstacles.flatMap((o) => o.pieces).find((w) => x >= w.left && x <= w.right && w.solid) ??
      site.floor
    const anchor = (at, trail) => {
      const x = site.left + at
      const deck = site.walks.find((w) => w.trail === trail) ?? ground(x)
      return { site, x, y: deck.surface(x), ground: deck }
    }
    const west = anchor(a),
      east = anchor(b, destination)
    const y = west.y - high
    const drop = east.y - low - y
    site.cable = {
      ...west,
      kind: 'cable',
      paper: id === 'unfinished',
      name,
      to: east,
      sag,
      drop,
      height: (u) => y + u * drop + 4 * u * (1 - u) * sag,
    }
  }
  // The folded glider rides an updraft. It shares the controllable
  // carrier and its safe dismounts, with a rising arc instead of a wire.
  line('unfinished', 'Paper glider', 2101, 2668, 55, 44, -32, 'The Paper Sea')
  line('harbour', 'Mooring line', 1057, 1350, 53, 47, 8, 'High Dock')
  line('mines', 'Haul line', 379, 938, 65, 104, 14)
  line('shore', 'Net line', 623, 1328, 38, 91, 13)
}

export function handle(g) {
  const { site, hero: h, reel } = g
  const line = site.cable
  if (reel && reel.line === line && !g.reduced && g.time - reel.at < reel.duration) return
  if (line && h.ground === line.ground && Math.abs(line.x - h.x) <= 20) return line
}

export function takeLine(g, line) {
  const h = g.hero
  g.reel = null
  g.checkpoint = { ground: line.ground, x: line.x }
  g.cable = { line, age: 0, x: h.x, y: h.y }
  h.ground = null
  h.vx = h.vy = h.buffer = h.coyote = 0
  h.dir = 1
}

function release(g) {
  const { line } = g.cable
  const { x, y, dir } = g.hero
  g.cable = null
  if (!g.reduced) {
    const distance = Math.abs(x - line.x)
    const duration = line.paper ? 0.65 + distance / 153 : 0.18 + distance / 459
    g.reel = { line, x, y, dir, at: g.time, duration }
  }
}

// The empty runner rolls home ahead of a traveller returning on foot.
// Lower the handle to hand height as it reaches the end of the wire.
export function runner(g, line) {
  if (g.cable?.line === line) return g.hero
  const reel = g.reel
  if (reel?.line === line && !g.reduced) {
    const u = (g.time - reel.at) / reel.duration
    if (u < 1) {
      const q = u * u * (3 - 2 * u)
      const x = lerp(reel.x, line.x, q)
      const lift = line.height((x - line.x) / (line.to.x - line.x))
      const lower = Math.max(0, 4 * u - 3)
      const y = lerp(lerp(reel.y, lift, Math.min(1, u * 7)), line.y, lower)
      return { x, y, dir: lerp(reel.dir, 1, q) }
    }
  }
  return { x: line.x, y: line.y, dir: 1 }
}

export function glide(g, input, dt) {
  const h = g.hero
  const grip = g.cable
  const { line } = grip
  const span = line.to.x - line.x
  const u = (h.x - line.x) / span
  if (input.jump || input.drop || input.use) {
    release(g)
    h.vy = input.jump ? -defaultMovement.jumpSpeed : 0
    return input.jump ? 'jump' : undefined
  }
  grip.age += dt
  const catchTime = 0.42
  if (grip.returning) {
    const v = Math.min(1, (grip.age - grip.returning) / catchTime)
    h.y = h.lastFloor = lerp(line.height(0), line.y, v * v * (3 - 2 * v))
    if (v === 1) g.cable = null
    return
  }
  if (grip.age < catchTime) {
    const v = grip.age / catchTime
    h.x = lerp(grip.x, line.x, v * v * (3 - 2 * v))
    h.y = h.lastFloor = lerp(grip.y, line.height(0), v * v * (3 - 2 * v))
    return
  }
  if (grip.age - dt < catchTime) {
    h.x = line.x
    h.vx = 28
  }
  const slope = (line.drop + 4 * line.sag * (1 - 2 * u)) / span
  const effort = Number(!!input.right) - Number(!!input.left)
  const pull = line.paper ? 173 : 134 + 205 * slope
  const acceleration = pull + effort * (effort < 0 ? 610 : 142)
  // The brake shoe catches the carriage before the post. Pay out the
  // handle over the last few yards instead of dropping the passenger.
  const brake = Math.max(11, Math.sqrt(260 * (line.to.x - h.x)))
  const back = Math.max(11, Math.min(110, Math.sqrt(260 * (h.x - line.x))))
  h.vx = clamp(h.vx + acceleration * dt, -back, Math.min(brake, effort > 0 ? 155 : 127))
  h.dir = h.vx < 0 ? -1 : 1
  h.x = clamp(h.x + h.vx * dt, line.x, line.to.x)
  const lower = clamp((h.x - line.to.x + 88) / 88, 0, 1)
  const height = line.height((h.x - line.x) / span)
  h.y = h.lastFloor = lerp(height, line.to.y, lower * lower * (3 - 2 * lower))
  if (h.x === line.to.x || h.x === line.x) {
    h.vx = 0
    if (h.x === line.x) grip.returning = grip.age
    else release(g)
  }
}

// The bucket is level as its axle turns. It only catches descending
// feet. The player can land from beneath, walk off or jump at any angle.
export function bucket(wheel, time, index) {
  const angle = wheel.rate * time + (index * PI) / 2
  const x = wheel.x + wheel.r * cos(angle)
  const top = wheel.y + wheel.r * sin(angle)
  return {
    id: 'bucket',
    site: wheel.site,
    index,
    time,
    x,
    left: x - 23,
    right: x + 23,
    top,
    surface: () => top,
  }
}

// A ray rolls its wings below a level back. The rim and the collision
// use this same span throughout the stroke and at the still pose.
export function ray(site, time, index) {
  const rest = site.school[index]
  const phase = time * 0.79 + index * 1.29
  const x = rest.x + 14 * sin(phase)
  const top = rest.y + 6 * sin(phase * 2)
  return { site, id: 'ray', index, time, x, top, left: x - 49, right: x + 49, surface: () => top }
}

export const movingSurface = (w) =>
  w?.id === 'carrier' || w?.id === 'bucket' || w?.id === 'ray' || w?.id === 'gondola'

function platform(site, time, i) {
  if (site.fair) return gondola(site, time, i)
  return site.school ? ray(site, time, i) : bucket(site.wheel, time, i)
}

export function restorePlatform(site, save, x) {
  if (save?.foot === 'carrier') {
    if (
      !Number.isInteger(save.index) ||
      !Number.isFinite(save.rotation) ||
      save.rotation < 0 ||
      save.rotation > 1
    )
      return
    const track = site?.journey?.rides[save.index]
    if (!track) return
    const w = carrier(track, save.rotation)
    if (x >= w.left && x <= w.right) return w
    return
  }
  const count =
    site?.fair &&
    save.foot === 'gondola' &&
    save.trail === fair &&
    Array.isArray(save.finds) &&
    save.finds.includes('sluices')
      ? axle.cabins
      : site?.school && save.foot === 'ray'
        ? site.school.length
        : site?.wheel && save.foot === 'bucket'
          ? 4
          : 0
  if (
    !count ||
    !Number.isInteger(save.index) ||
    save.index < 0 ||
    save.index >= count ||
    !Number.isFinite(save.rotation) ||
    save.rotation < 0
  )
    return
  const w = platform(site, save.rotation, save.index)
  if (x >= w.left && x <= w.right) return w
}

// A wheel stopped diagonally can put the two upper trays out of jumping
// range. Park it with a tray on each axis, keeping the rider's footing
// relative to the nearest tray even when loading a moving save.
export function parkPlatforms(g) {
  if (!g.reduced || !g.rotation) return
  g.rotation = 0
  for (const position of [g.hero, g.checkpoint]) {
    const w = position.ground
    if (!movingSurface(w) || w.id === 'carrier') continue
    const wheel = w.site.wheel
    const index =
      w.id === 'gondola'
        ? (w.index + Math.round((w.time * 0.32 * axle.cabins) / (Math.PI * 2))) % axle.cabins
        : !wheel
          ? w.index
          : (((w.index + Math.round((w.time * wheel.rate * 2) / PI)) % 4) + 4) % 4
    const parked = platform(w.site, 0, index)
    position.x += parked.x - w.x
    position.y = parked.top
    if (position === g.hero) position.lastFloor = parked.top
    position.ground = parked
  }
}

export function carry(g, dt) {
  parkPlatforms(g)
  const h = g.hero
  const w = h.ground
  if (!g.reduced) g.rotation += dt
  if (!movingSurface(w)) return
  const next = w.id === 'carrier' ? advance(g, w, dt) : platform(w.site, g.rotation, w.index)
  h.x += next.x - w.x
  h.y = h.lastFloor = next.top
  h.ground = next
}

export function landOnPlatform(g, before, dt) {
  const { hero: h, site, rotation } = g
  const wheel = site.wheel
  if (h.ground || h.vy < 0) return
  const lift = catchCarrier(g, before, dt)
  if (lift) {
    h.y = h.lastFloor = lift.top
    h.vy = h.coyote = 0
    h.landing = 0.08
    h.ground = lift
    return
  }
  const rays = site.school
  const cars = site.fair && g.trail === fair && g.finds.has('sluices')
  if (
    cars
      ? Math.abs(h.x - axle.x) > axle.radius + axle.span
      : rays
        ? h.x < rays[0].x - 65 || h.x > rays.at(-1).x + 65
        : !wheel || Math.abs(h.x - wheel.x) > wheel.r + 24
  )
    return
  for (let i = 0; i < (cars ? axle.cabins : (rays?.length ?? 4)); i++) {
    if (h.dropping && g.checkpoint.ground.index === i) continue
    const w = platform(site, rotation, i)
    if (cars && w.top >= waterline(g)) continue
    if (h.x < w.left || h.x > w.right || h.y < w.top) continue
    const old = g.reduced ? w : platform(site, rotation - dt, i)
    if (before > old.top + 0.001) continue
    h.y = h.lastFloor = w.top
    h.vy = h.coyote = 0
    h.landing = 0.08
    h.ground = w
    return
  }
}

export function takeoff(g, input, movement, dt) {
  const { site, hero: h } = g
  const pad = site.spring
  if (
    !pad ||
    h.ground !== pad.ground ||
    Math.abs(h.x - pad.x) > pad.radius ||
    (!input.jump && h.buffer <= dt)
  )
    return movement
  g.bounce = { pad, at: g.time, rising: true }
  return { ...movement, jumpSpeed: pad.jumpSpeed }
}
