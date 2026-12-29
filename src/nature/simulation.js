import { places } from '../lands/road/blocks/places.js'
import { winch } from '../trails/regions/whispering-pines.js'
import { cryptPerch, perchFor } from './perches.js'
import { design } from '../trails/design.js'
import { regions, regionAt, floorAt, left, right, camps } from '../trails/atlas.js'
import { clamp } from '@hermretro/hermatic-engine/core/math'
import { span } from '@hermretro/hermatic-engine/core/geometry'
import { askedFor, climate, dayLength } from './climate.js'
import { blend, calm, drift, govern, seenHour, settle } from './air.js'
import { sunsetHour } from './sun.js'

export const habitatSizes = {
  fox: 19,
  rabbit: 14,
  frog: 9,
  owl: 17,
  bat: 12,
  fireflies: 14,
  butterfly: 9,
}
const homes = [
  ...regions.flatMap((r) => r.stags.map((x) => ['stag', x])),
  ...regions.flatMap((r) => r.kingfishers.map((x) => ['bird', x])),
  ...design.props.filter((p) => Object.hasOwn(habitatSizes, p.kind)).map((p) => [p.kind, p.x]),
  ['fox', -1740],
  ['fox', -596],
  ['fox', 6630],
  ['fox', 2840],
  ['rabbit', -2322],
  ['rabbit', -1575],
  ['rabbit', -325],
  ['rabbit', 677],
  ['rabbit', 2792],
  ['rabbit', 7170],
  ['owl', winch.perch],
  ['owl', -720],
  ['owl', cryptPerch],
  ['owl', 7660],
  ['frog', 151],
  ['frog', 350],
  ['frog', 1041],
  ['frog', 1309],
  ['bat', 960],
  ['bat', 1140],
  ['bat', 4190],
  ['bat', 4945],
  ['bat', 5020],
  ['bat', 5590],
  ['bat', 5980],
  ['fireflies', -1780],
  ['fireflies', -1360],
  ['fireflies', -570],
  ['fireflies', 404],
  ['fireflies', 1155],
  ['butterfly', -910],
  ['butterfly', -335],
  ['butterfly', 420],
  ['butterfly', 670],
  ['butterfly', 2220],
  ...[-2260, 601, 3200, 4860, 6680, 9150].map((x) => ['white-stag', x]),
]
function population() {
  const groups = regions.map(() => [])
  for (const [kind, home] of homes) {
    // Ground animals turn at a clearing instead of fleeing into a fire.
    let west = left + 64,
      east = right - 64
    if (['fox', 'stag', 'white-stag', 'rabbit', 'frog'].includes(kind)) {
      const gap = kind.endsWith('stag') ? 48 : 31
      // Their paths stop short of solid obstacles and of the furniture
      // each leaves behind. A saved, open road uses the same clearings.
      const avoid = (a, b, space) => {
        if (b < home) west = Math.max(west, Math.min(home, b + space))
        if (a > home) east = Math.min(east, Math.max(home, a - space))
      }
      for (const { fire } of camps) avoid(fire.x, fire.x, gap)
      for (const { left, right } of Object.values(places)) avoid(left, right, gap - 11)
      avoid(-2140, -2030, gap - 11)
      avoid(-1515, -1250, gap - 11)
      avoid(-508, -411, gap - 11)
    }
    groups[regionAt(home)].push({
      west,
      east,
      kind,
      home,
      perch: perchFor(kind, home),
      x: home,
      y: floorAt(home),
      dir: -1,
      alarm: 0,
      mode: 'rest',
      speed: 0,
      age: 0,
    })
  }
  return groups
}
export function worldState(options = {}) {
  const state = {
    ticks: 0,
    offset: 0,
    animals: population(),
    zones: [],
    preview: {},
    seconds: 0,
    // What is asked of the sky, and how far it has followed. See air.js.
    air: calm(),
  }
  setTime(state, options)
  return state
}
const untouched = ({ parts, felt, hurried }) =>
  !hurried && !felt.size && parts.length === 1 && parts[0].kind === null

// Nature's own weather, and whatever was asked for in its place.
function skyOver(w, i, distance) {
  const zone = design.climate?.[regions[i].id]
  const { air } = w
  if (untouched(air)) return climate(w.seconds, i, zone, w.preview, distance)
  const { hurried, felt, parts } = air
  const seen = { ...w.preview, hurried }
  if (felt.has('hour')) seen.hour = seenHour(air, hourOf(w))
  const skies = parts.map(({ kind, share }) => {
    const weather = kind ? askedFor(kind, i) : w.preview.weather
    return { share, sky: climate(w.seconds, i, zone, { ...seen, weather }, distance) }
  })
  return govern(blend(skies), felt)
}
// The same moving front supplies a strip of rain, the ground below it and
// a nearby secret. Sample by distance without moving the celestial clock.
export function forecastAt(w, x) {
  const i = regionAt(x),
    r = regions[i]
  const across = (x / span - r.start) / r.profile.length
  return skyOver(w, i, i - 1.5 + across)
}
const secondsOf = (w) => w.offset + w.ticks / 120
const hoursOf = (w) => sunsetHour + (secondsOf(w) * 24) / dayLength
/** What the clocks say, from 0 to 24. One hour for the whole world. */
export const hourOf = (w) => hoursOf(w) % 24
/** How many midnights have passed since the first evening. */
export const dayOf = (w) => Math.floor(hoursOf(w) / 24)

function updateClimate(w) {
  w.seconds = secondsOf(w)
  for (const i of regions.keys()) w.zones[i] = skyOver(w, i)
}
// Every animal is where it belongs at this hour.
function resettle(w) {
  for (const [i, animals] of w.animals.entries())
    for (const a of animals) routine(a, w.zones[i], null, w.seconds, 0, w.reduced)
}
/** Whatever was asked of the sky is there at once. */
export function clearAir(w) {
  settle(w.air)
  updateClimate(w)
}
/** Moves the clock by some seconds of its own time, for good. It never runs back past the first evening. */
export function moveClock(w, seconds) {
  w.offset += seconds
  while (secondsOf(w) < 0) w.offset += dayLength
  updateClimate(w)
}
/** Turns the clock to an hour for good, the short way round, so that the sky can run backwards too. */
export function turnTo(w, hour) {
  const way = ((((hour - hourOf(w)) % 24) + 36) % 24) - 12
  moveClock(w, (way / 24) * dayLength)
  if (Math.abs(way) > 1) resettle(w)
}
export function setTime(w, { hour = sunsetHour, weather = 'auto', event = 'auto' } = {}) {
  const now = secondsOf(w)
  const target = ((hour - sunsetHour) * dayLength) / 24
  const skip = (((target - now) % dayLength) + dayLength) % dayLength
  if (skip < dayLength - 1e-6) w.offset += skip
  w.preview = { weather, event }
  updateClimate(w)
  resettle(w)
}

function awake(kind, c) {
  const night = c.night > 0.55
  switch (kind) {
    case 'white-stag':
      return c.event === 'white-stag'
    case 'owl':
    case 'bat':
      return night
    case 'fireflies':
      return night || c.event === 'swarm'
    case 'butterfly':
      return !night && c.rain < 0.2 && c.snow < 0.2
    case 'frog':
      return c.wet > 0.1 || night
    case 'bird':
      return !night
    default:
      return true
  }
}
function routine(a, c, visitor, t, dt, reduced = false) {
  const { kind, home } = a
  const phase = t + home * 2
  const distance = visitor ? Math.hypot(visitor.x - a.x, visitor.y - a.y) : Infinity
  const flying = kind === 'bird' || kind === 'bat' || kind === 'owl'
  const deer = kind === 'stag' || kind === 'white-stag'
  a.age += dt
  if (!awake(kind, c)) {
    a.mode = 'sleep'
    a.x = home
    a.y = a.perch?.y ?? floorAt(home)
    a.alarm = 0
    return
  }
  const previous = a.mode
  const shy = deer ? 79 : kind === 'rabbit' ? 65 : 48
  if (distance < shy && a.alarm <= 0) {
    a.alarm = deer ? 1.95 : 1.4
    a.dir = visitor.x < a.x ? 1 : -1
  }
  a.alarm = Math.max(0, a.alarm - dt)
  let target = home,
    pace = 23,
    altitude = 0
  if (kind === 'bat' || kind === 'butterfly' || kind === 'fireflies') {
    a.mode = 'circle'
    target += Math.sin(phase * 0.87) * (kind === 'bat' ? 80 : 21)
    altitude = kind === 'bat' ? 89 + Math.sin(phase * 2) * 26 : 21 + Math.sin(phase * 2) * 10
    pace = 95
  } else if (flying) {
    if (reduced) a.alarm = 0
    // Finish a startled flight at the perch before starting another hunt.
    // A clock jump still puts the owl on its ledge until the next motion step.
    const returning = previous === 'scatter' || previous === 'return'
    const hunting = dt > 0 && !reduced && kind === 'owl' && !returning && Math.sin(phase * 0.24) > 0.12
    a.mode = a.alarm ? 'scatter' : hunting ? 'hunt' : 'perch'
    if (!dt && a.mode === 'perch') a.x = home
    if (a.mode === 'scatter') {
      target += a.dir * 72
      altitude = floorAt(home) - a.perch.y + 60
    } else if (a.mode === 'hunt') {
      target += Math.sin(phase * 0.65) * 96
      altitude = 30 + Math.sin(phase * 1.3) * 22
    }
    pace = 110
  } else if (a.alarm > 0) {
    a.mode = deer && a.alarm > 1.64 ? 'watch' : 'flee'
    if (kind === 'rabbit') target = home
    else target = a.x + (a.mode === 'watch' ? 0 : a.dir * 58)
    pace = deer ? 119 : 89
  } else if (kind === 'fox') {
    a.mode = c.night > 0.55 || Math.sin(phase * 0.21) > -0.32 ? 'hunt' : 'den'
    if (a.mode === 'hunt') target += Math.sin(phase * 0.28) * 115
    pace = 41
  } else {
    const roam = Math.sin(phase * 0.19)
    // Village stags graze in a small clearing but can still bolt along the trail.
    target += roam * (kind === 'white-stag' ? 62 : kind === 'rabbit' ? 34 : 14)
    a.mode = deer && Math.abs(roam) > 0.68 ? 'graze' : 'wander'
    pace = deer ? 15 : 18
  }
  const range = deer ? 205 : 125
  target = clamp(target, Math.max(a.west, home - range), Math.min(a.east, home + range))
  const dx = clamp(target - a.x, -pace * dt, pace * dt)
  if (!a.alarm && Math.abs(dx) > 0.015) a.dir = Math.sign(dx)
  a.x += dx
  a.speed = dt ? Math.abs(dx) / dt : 0
  const floor = floorAt(a.x)
  // Approach the fixed landing point with wings open, even after horizontal
  // travel ends. An owl can still have several wingbeats of descent left.
  const goal =
    a.mode === 'perch'
      ? Math.min(a.perch.y, floor - Math.min(18, Math.abs(a.x - home)))
      : floor - altitude
  a.y = flying && dt ? Math.min(floor, a.y + clamp(goal - a.y, -dt * 120, dt * 120)) : goal
  if (a.mode === 'perch' && (a.x !== home || a.y !== a.perch.y)) a.mode = 'return'
  if (previous !== a.mode) a.age = 0
}

// Nearby wildlife runs at 30 Hz. Distant habitats still follow the same clock
// at 1 Hz. A separate step counter keeps the world independent of display FPS.
export function advanceWorld(g) {
  const w = g.world
  w.ticks++
  if (w.ticks % 4) return
  drift(w.air, 1 / 30)
  if (w.ticks % 12 === 0) updateClimate(w)
  // The world holds its breath for a beat, and the animals with it.
  if (g.wild?.stopped > 0) return
  const visitor = g.room || g.away ? null : g.hero
  for (let i = 0; i < w.animals.length; i++) {
    for (const a of w.animals[i]) {
      const near = visitor && Math.abs(visitor.x - a.home) < 1200
      if ((!near || w.reduced) && w.ticks % 120) continue
      if (w.reduced) {
        routine(a, w.zones[i], null, w.seconds, 0, w.reduced)
        continue
      }
      routine(
        a,
        a.kind === 'frog' || a.kind === 'butterfly' ? forecastAt(w, a.home) : w.zones[i],
        near ? visitor : null,
        w.seconds,
        near ? 1 / 30 : 1,
      )
    }
  }
}
