import { airs } from '../sound/airs.js'
import { places } from '../sound/places.js'
import { lineOf, mark, standing } from './line.js'

// Wheels and joints belong to the moving country, even when it stops.
export const carriage = {
  ...airs.carriage,
  small: airs.carriage.small.filter(([name]) => !['joint', 'wheels', 'rain'].includes(name)),
}

const through = places.sleeper.tune.filter((phrase) => phrase !== null)
export const ridge = (h, land) => h.y <= land.top + 320 && Math.floor((h.x - land.left) / 640) === 4

export function music(w, land) {
  const fits = w.on(land, 'fits')
  const tune = fits ? through : null
  if (ridge(w.hero, land)) return { mix: 0, wind: 0, tune }
  if (standing(land) || (!fits && w.time < land.state.restUntil)) return { mix: 0, tune }
  const third = Math.floor((w.hero.x - land.left) / 640) === 1
  const tunnel = land.state.passing === 't'
  const roof = w.hero.y <= land.top + 320
  return {
    tune,
    room: tunnel ? 'hall' : roof ? 'far' : 'near',
    mix: third ? { second: 0, run: 0, beat: 0, floor: 0.5 } : { beat: 0.35, run: roof ? 0.25 : 0.6 },
  }
}

// The gap borrows one bar. Once the hills fit, even the last hook carries a picture.
export function passing(it, w, letter, crossed) {
  const { land } = it
  const { phi, speed } = lineOf(land)
  const { x, y } = w.hero
  const track = Math.floor(phi / mark)
  const turns = it.track !== undefined && track !== it.track
  it.track = track
  const gap = letter === 'x' && !w.on(land, 'fits')
  if (gap && land.state.passing !== 'x') land.state.restUntil = w.time + w.barLong
  land.state.passing = letter
  if (ridge(w.hero, land)) return
  if (!speed) {
    w.hold('chord', { id: it.id, at: 0, gain: 0.44 * (1 - w.quiet) })
    return
  }
  if (gap) return
  const roof = y <= land.top + 320
  if (turns) w.noise('wheels', x, it.y, { volume: roof ? 0.42 : 0.25, range: 720, pitch: 0.74 })
  if (letter === 't') w.hold('hum', { id: it.id, pitch: -5, gain: 0.3 })
  if (!crossed) return
  if (!roof) w.noise('paper', x, y - 24, { volume: 0.22 })
  if (letter === 'm') w.noise('frog', x + 70, y, { volume: 0.48 })
  if (letter === 'w') w.noise('bell', x + 80, y, { note: 2, volume: 0.34 })
}
