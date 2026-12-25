import { master, mix } from './audio/mix.js'
import { createClimate } from '@hermretro/hermatic-engine/ecology'
import { speed } from '@hermretro/hermatic-engine/physics/collision'
import { doorKind, passageKind } from '../scene/entrances.js'
import { lakeOrigin, poolX, regions, ledges } from '../trails/atlas.js'
import { forecastAt } from '../nature/simulation.js'
import { bridge, hollow, pool, wharf } from '../trails/regions/lantern-hollow.js'
import { lands } from '../stream/rules.js'
import { puzzleStops } from './routes.js'
import { turn } from './audio/turns.js'
import { hz, score, signal, themes } from './audio/score.js'

const spring = ledges.find((site) => site.door !== null && passageKind(site) === 'waterfall')
const bridgeX = lakeOrigin + 473
const climate = createClimate(404, { seasonDays: 1 })
const phrases = {
  coin: [81, 86],
  cart: [74, 78, 81, 86],
  relic: [71, 78, 83, 86],
  unlock: [62, 69, 78],
  win: [62, 69, 66, 64, 69, 74, 81, 86],
  join: [62, 69, 74],
  gather: [74, 78],
  ride: [57, 64, 69],
  leave: [69, 62],
  scope: [74, 81],
  back: [69, 64],
}

function chimeKey(g) {
  // The three submerged bells sound low to high in order of decreasing size.
  const index = puzzleStops.findIndex((x) => Math.abs(g.away.hero.x - x) < 50)
  const keys = g.away.zone.id === 'drowned' ? [57, 62, 50] : [62, 69, 74]
  return keys[index] ?? 74
}

function passageSound(g, previous) {
  const room = g.room ?? previous?.room
  if (room) {
    const gate = room.place.doors.find((d) =>
      g.room ? d.outside === room.outside : d.floor === room.floor,
    )
    if (gate) return doorKind(room.place, gate)
  }
  const ground = g.hero.ground
  if (ground?.door == null) return 'cave'
  const kinds = [passageKind(ground), passageKind(ledges[ground.door])]
  return kinds.find((kind) => kind !== 'cave') ?? 'cave'
}

function cue(sound, g, event, previous) {
  if (event === 'bell' || event === 'chime') {
    const key = event === 'chime' && g.away ? chimeKey(g) : g.bells === 3 ? 57 : 50
    for (const [partial, gain] of [
      [0, 0.105],
      [12, 0.044],
      [19, 0.023],
    ])
      sound.note({ hz: hz(key + partial), gain, duration: partial ? 1.4 : 2.7 })
  } else if (event === 'repair') {
    for (const note of signal(62, 0.16, 0.085)) sound.note(note)
  } else if (
    event === 'passage' ||
    event === g.room?.place.id ||
    (event === 'leave' && previous?.room)
  ) {
    const kind = passageSound(g, previous)
    if (kind === 'waterfall') {
      sound.step('water', { volume: 0.9 })
      sound.note({ wave: 'noise', hz: 148, cutoff: 1250, duration: 0.68, gain: 0.065 })
    } else if (kind === 'secret') {
      for (const key of [62, 69, 76])
        sound.note({ hz: hz(key), gain: 0.048, duration: 1.1, delay: (key - 62) / 45 })
    } else if (kind === 'door') {
      sound.play('door')
    } else {
      sound.step('stone', { volume: 0.56 })
      sound.note({ wave: 'noise', hz: 84, cutoff: 340, duration: 0.65, gain: 0.05 })
    }
  } else if (event === 'locked') sound.play('locked')
  else if (event === 'turn' || event === 'operate' || event === 'climb')
    sound.step(event === 'climb' ? 'wood' : 'metal', { volume: 0.62 })
  else if (Object.hasOwn(phrases, event)) {
    const long = event === 'win'
    phrases[event].forEach((key, index) =>
      sound.note({
        wave: 'triangle',
        hz: hz(key),
        delay: index * (long ? 0.15 : 0.082),
        duration: long ? 0.74 : 0.28,
        gain: 0.082,
        cutoff: 3500,
      }),
    )
  }
}

// The voyage shares the mainland clock, but its skies use the seasonal
// forecast from the frontier renderer. Frostveil turns all rain to snow.
function weatherAt(g) {
  if (!g.away) return forecastAt(g.world, g.room?.outside ?? g.hero.x)
  const clock = g.world.zones[g.region]
  const { id } = g.away.zone
  const sky = climate(clock)
  const sheltered = id === 'root' || id === 'drowned'
  return {
    darkness: clock.darkness,
    wind: sheltered ? 0 : sky.wind,
    rain: sheltered || id === 'frost' ? 0 : sky.rainIntensity,
  }
}

function waterAt(g, theme) {
  if (g.away) return theme.water
  if (g.room) return 0
  if (g.trail === hollow)
    return { x: (pool.left + pool.right) / 2, y: pool.top, range: 400, volume: 0.9 }
  if (g.trail === wharf) return 0.52
  if (theme !== themes['sunset-lake']) return theme.water
  if (spring && Math.abs(g.hero.x - spring.x) < 265)
    return { x: spring.x, y: spring.y, range: 330, volume: 0.95 }
  const x = Math.abs(g.hero.x - bridgeX) < Math.abs(g.hero.x - poolX) ? bridgeX : poolX
  return { x, range: 440, volume: 0.6 }
}

function surfaceAt(g, theme, weather) {
  if (g.away) return theme.surface
  if (g.room) return ['mill', 'cabin', 'pines'].includes(g.room.place.id) ? 'wood' : 'stone'
  if (g.trail === wharf || g.hero.ground === bridge) return 'wood'
  if (!g.trail && Math.abs(g.hero.x - bridgeX) < 94) return 'wood'
  if (weather.cover > 0.4) return 'snow'
  if (weather.wet > 0.5 && theme.surface === 'grass') return 'mud'
  return theme.surface
}

export function soundtrack() {
  let sound, context, previous, wild
  let active = false
  let stride = 0
  let intensity = 0
  let made = false
  let found
  const met = new Set()

  // A loose square joins her without a button press or a game event.
  // Remember the company she already had when the game opened.
  function joined(w) {
    if (!w) {
      found = null
      return false
    }
    if (found !== w.found) {
      found = w.found
      met.clear()
      for (const name of found) if (name.startsWith('square:')) met.add(name.slice(7))
    }
    let first = false
    for (const it of w.company) {
      if (!it.along || !it.art || met.has(it.art)) continue
      met.add(it.art)
      first = true
    }
    return first
  }

  const perform = (name) => {
    for (const note of turn(name)) sound.note(note)
  }

  // A gesture can arrive while the page is still laying out the first picture.
  function making() {
    if (!active || made) return
    made = true
    if (context?.state === 'suspended') {
      context
        .resume()
        .then(() => {
          if (active) perform('making')
        })
        .catch(() => {})
    } else perform('making')
  }

  // The lands bring their own music and keep the same clock.
  function play(tick, state, eighth) {
    const { land, rain, interior } = state
    let home = 0
    if (found)
      for (const name of found) {
        if (name.startsWith('home:')) home++
        if (name.startsWith('on:road/home-')) home += 4
      }
    if (!land) return score(tick, { ...state, home }, eighth)
    return land.score(tick, { ...land, home, rain: rain * (1 - interior) }, eighth)
  }

  function resume() {
    try {
      const Audio = globalThis.AudioContext ?? globalThis.webkitAudioContext
      if (!Audio && typeof globalThis.__hermaticAudio !== 'function') return
      if (Audio && !context) context = master(new Audio())
      if (context && context.state !== 'running') context.resume().catch(() => {})
      sound ??= mix(context, play)
      active = true
    } catch {
      // A browser may deny audio entirely. The game still runs without it.
      active = false
    }
  }

  function stop() {
    active = false
    sound?.stop()
    wild?.stop()
    previous = undefined
    stride = intensity = 0
  }

  // A great square and a small one share a save event. Listen before the land
  // takes its noises, then play the answer through this frame's levels.
  function update(g, dt, event) {
    const first = joined(g.wild)
    const big = g.wild?.noises.some((one) => one.sound === 'great-home')
    frame(g, dt, event)
    if (!active) return
    if (big) perform('great-home')
    else if (first && (!event || event === 'lift')) perform('following')
    else if (event) perform(event)
  }

  function frame(g, dt, event) {
    if (!active) {
      // What nobody could hear is not made up for later.
      if (g.wild) g.wild.noises.length = 0
      return
    }
    if (g.wild && lands()) wild ??= lands().landSound({ sound, context })
    if (wild && g.land && !g.away && !g.room) {
      previous = undefined
      return wild.update(g, dt, event, weatherAt(g))
    }
    const music = wild && g.wild && !g.away && !g.room ? wild.beside(g, dt, event) : 1
    const h = g.away?.hero ?? g.hero
    const riding = !!g.away?.ride
    const below = !g.away && g.trail === hollow
    const id = g.away?.zone.id ?? (below ? 'hollow' : regions[g.region].id)
    const theme = themes[id]
    const weather = weatherAt(g)
    const velocity = riding || h.swimming ? Math.hypot(h.vx, h.vy) : Math.abs(h.climbing ? h.vy : h.vx)
    const motion = Math.min(1, velocity / speed)
    intensity += (motion - intensity) * (1 - Math.exp(-dt * (motion > intensity ? 5 : 2)))
    sound.update(dt, {
      x: h.x,
      y: h.y,
      theme,
      land: null,
      intensity,
      ride: g.away?.ride,
      night: weather.darkness,
      wind: weather.wind * theme.wind,
      rain: weather.rain,
      water: waterAt(g, theme),
      interior: g.room ? 1 : below || id === 'root' || id === 'drowned' ? 0.6 : (wild?.shelter() ?? 0),
      volume: 0.52,
      music: 0.76 * music,
      ambience: 0.53,
      effects: 0.8,
    })
    if (event) cue(sound, g, event, previous)

    // Measure actual travel, ignoring changes of coordinate system at doors,
    // checkpoints and crossings. Rides carry the listener without footfalls.
    const grounded = !!h.ground
    if (previous?.hero !== h || previous.warp !== g.warp || riding || previous.riding) stride = 0
    else if (h.swimming || h.climbing || grounded) {
      const surface = h.swimming ? 'water' : h.climbing ? 'wood' : surfaceAt(g, theme, weather)
      const dx = h.x - previous.x
      const dy = h.y - previous.y
      const distance = h.swimming ? Math.hypot(dx, dy) : Math.abs(h.climbing ? dy : dx)
      const interval = h.swimming ? 64 : 44
      stride += distance
      if (grounded && previous.airborne) {
        sound.step(surface, { volume: 0.83 })
        stride = 0
      } else if (stride >= interval) {
        sound.step(surface, { volume: 0.43 })
        stride %= interval
      }
    } else if (previous.grounded && h.vy < -150) {
      sound.note({ wave: 'triangle', hz: 247, to: 440, gain: 0.052, duration: 0.14 })
    }
    previous = {
      room: g.room,
      hero: h,
      warp: g.warp,
      x: h.x,
      y: h.y,
      grounded,
      riding,
      airborne: !grounded && !h.climbing && !h.swimming,
    }
  }

  return { resume, stop, update, making }
}
