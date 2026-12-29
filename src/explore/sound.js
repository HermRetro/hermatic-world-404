import { buildingAt } from './inside/rooms.js'
import { master, mix } from '../frontier/audio/mix.js'
import { score, themes } from '../frontier/audio/score.js'
import { palette } from './scenery/palettes.js'
import { enclosed, surroundings } from './scenery/sky.js'

// The existing score and surface sounds, without the quest and item cues.
const voices = {
  forest: 'whispering-pines',
  wetland: 'root',
  earth: 'root',
  lake: 'sunset-lake',
  vault: 'hollow',
  cave: 'crystal-caverns',
  desert: 'glass',
  downs: 'amber',
  ruin: 'twilight-ruins',
  paper: 'silent',
  clouds: 'cloud',
  coast: 'coast',
  peaks: 'moonlit-heights',
}

function themeFor(p) {
  return themes[p.id] ?? themes[voices[p.country]]
}

// Planks on the water, ice on a glacier and the steel of the gantry
// should be audible without taking a walker's eyes off the path.
export function footfall(g) {
  const { site, hero: h } = g
  if (g.hollow) {
    const material = h.ground?.kind
    if (['ice', 'crystal'].includes(material)) return 'ice'
    if (['iron', 'pipe', 'cage', 'film'].includes(material)) return 'metal'
    if (['stone', 'ore', 'tile'].includes(material)) return 'stone'
    if (['flower', 'cap'].includes(material)) return 'grass'
    return 'wood'
  }
  if (g.room) return g.room.lower ? 'stone' : 'wood'
  const hall = buildingAt(g)
  if (hall) {
    if (['echo', 'tide', 'office', 'cellar'].includes(hall.id)) return 'stone'
    if (['dome', 'cinema'].includes(hall.id)) return 'metal'
    return 'wood'
  }
  const p = palette(site, g.night)
  if (g.climb)
    return { vineway: 'wood', taproot: 'grass', draft: 'ice', prism: 'ice', haul: 'metal' }[g.climb.kind]
  if (h.ground?.material) {
    const kind = h.ground.material
    if (['pipe', 'metal', 'film'].includes(kind)) return 'metal'
    if (['wood', 'cargo', 'root', 'books', 'paper'].includes(kind)) return 'wood'
    if (kind === 'straw') return 'grass'
    if (kind === 'ice') return 'ice'
    return 'stone'
  }
  if (h.ground !== site.floor) {
    if (site.id === 'frost') return 'ice'
    if (site.id === 'moonlit-heights') return 'snow'
    if (['deadair', 'clockwork', 'sleeper', 'waterworks', 'frames'].includes(site.id)) return 'metal'
    if (
      p.country === 'cave' ||
      p.country === 'earth' ||
      p.country === 'ruin' ||
      site.id === 'glass' ||
      site.id === 'drowned' ||
      site.id === 'observatory'
    )
      return 'stone'
    return 'wood'
  }
  if (['rail', 'sleeper', 'deadair', 'clockwork', 'waterworks'].includes(site.id)) return 'metal'
  if (site.spans.some(([a, z]) => h.x >= site.left + a && h.x <= site.left + z)) {
    return ['drowned', 'silent', 'undercroft', 'twilight-ruins', 'observatory'].includes(site.id)
      ? 'stone'
      : 'wood'
  }
  return themeFor(p).surface
}

function climate(g) {
  const trip = g.trip
  const transit = trip && trip.from.site !== trip.from.to.site
  const { a, b, u } = g.climb
    ? {
        a: palette(g.climb.bottom.site, g.night),
        b: palette(g.climb.top.site, g.night),
        u: Math.max(0, Math.min(1, (g.climb.bottom.y - g.hero.y) / g.climb.height)),
      }
    : transit
      ? { a: palette(g.site, g.night), b: palette(trip.from.to.site, g.night), u: trip.progress }
      : g.hollow
        ? { a: palette(g.site, g.night), b: palette(g.site, g.night), u: 0 }
        : surroundings(g.site.path, g.hero.x, g.night)
  const kind = g.climb?.kind ?? trip?.from.kind
  const afloat = kind === 'ferry'
  const aloft = kind === 'balloon' || kind === 'wind' || kind === 'draft' || kind === 'prism'
  const underground =
    !!g.room ||
    g.hollow === 'mill' ||
    g.hollow === 'bazaar' ||
    (g.hollow === 'mount' && g.hero.y > 690) ||
    g.trail === 'Lost Fairground' ||
    !!buildingAt(g) ||
    kind === 'haul' ||
    kind === 'taproot' ||
    (g.hero.ground?.below && g.trail !== 'Sunken Wharf')
  const between = (sample) => sample(a) * (1 - u) + sample(b) * u
  return {
    theme: themeFor((transit || g.climb) && u > 0.5 ? b : palette(g.site, g.night)),
    wind: aloft ? 0.97 : underground ? 0.12 : between((p) => themeFor(p).wind * 0.6),
    water: afloat ? 0.89 : between((p) => (p.water ? 0.56 : 0)),
    rain: between((p) => (p.weather === 'rain' ? 0.5 : p.weather === 'drips' ? 0.17 : 0)),
    interior: underground || kind === 'cart' ? 0.74 : between((p) => (enclosed(p) ? 0.53 : 0)),
  }
}

export function audio() {
  let context,
    sound,
    active = false,
    next = 0,
    intensity = 0
  function resume() {
    try {
      const Audio = globalThis.AudioContext ?? globalThis.webkitAudioContext
      if (!Audio && typeof globalThis.__hermaticAudio !== 'function') return
      if (Audio && !context) context = master(new Audio())
      if (context && context.state !== 'running') context.resume().catch(() => {})
      sound ??= mix(context, score)
      active = true
    } catch {
      active = false
    }
  }
  function stop() {
    active = false
    next = intensity = 0
    sound?.stop()
  }
  function update(g, dt, event) {
    if (!active || !g.started) return
    const ride = g.trip?.from.kind
    const h = g.hero
    const foot = footfall(g)
    const rolling = ride === 'train' || ride === 'cart'
    const activity = rolling ? 0.58 : ride ? 0.22 : Math.abs(h.vx) / 196
    intensity += (activity - intensity) * (1 - Math.exp(-3 * dt))
    sound.update(dt, {
      ...climate(g),
      x: h.x,
      y: h.y,
      ride: rolling ? 'train' : ride,
      intensity,
      night: Number(g.night),
      volume: 0.5,
      music: 0.61,
      ambience: 0.64,
      effects: 0.72,
    })
    if (event === 'jump') sound.play('jump', { volume: g.bounce?.rising ? 0.56 : 0.42 })
    if (event === 'cable') sound.step(g.cable?.line.paper ? 'grass' : 'metal', { volume: 0.44 })
    if (['enter', 'leave'].includes(event)) sound.step('wood', { volume: 0.7 })
    if (event === 'splash' || event === 'sluices') sound.step('water', { volume: 0.6 })
    if (event === 'rustle') sound.step('grass', { volume: 0.22 })
    if (event === 'metal' || event === 'carousel') sound.step('metal', { volume: 0.52 })
    if (event === 'land') sound.step(foot, { volume: 0.64 })
    if (['mail', 'model', 'splice', 'eclipse'].includes(event)) sound.step('metal')
    if (event === 'card' || event === 'silk') sound.step('grass', { volume: 0.32 })
    if (['carillon', 'chime', 'ring', 'belfry', 'prism', 'bell', 'signal'].includes(event)) {
      // One physical strike. The bronze bell sustains a low body tone,
      // the smaller stone has a quick glassy ring and a faint cave echo.
      const bronze = event === 'carillon' || event === 'belfry'
      const hz = bronze ? 156 : 525
      const duration = bronze ? 3.6 : 1.8
      sound.note({ wave: 'sine', hz, duration, attack: 0.006, gain: 0.07 })
      sound.note({
        wave: 'sine',
        hz: hz * (bronze ? 2.72 : 2.39),
        duration: duration * 0.45,
        gain: 0.022,
        attack: 0.004,
      })
      sound.note({ wave: 'sine', hz, delay: 0.24, duration: duration * 0.62, gain: 0.015 })
    }
    if (event === 'arrive') sound.step(foot)
    if (ride && event === ride)
      sound.step(ride === 'lift' || rolling || ride === 'chain' || ride === 'winch' ? 'metal' : 'wood')
    if (g.stride >= next && h.ground && Math.abs(h.vx) > 10 && !ride) {
      sound.step(foot, { volume: 0.5 })
      next = g.stride + 47
    }
  }
  return { resume, stop, update }
}
