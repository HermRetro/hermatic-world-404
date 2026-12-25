import { forecastAt } from '../../../nature/simulation.js'
import { sunsetHour } from '../../../nature/sun.js'
import { sings } from '../../kit/parts/tapes/sings.js'
import { silent, sing } from './gentlemen.js'

// What the three gentlemen sing is not a forecast. Whoever makes them sing it orders it, and they do it
// themselves before every rain and every fog, some seconds ahead. While it rains they sing what the rain is,
// and in fog what the fog is.
const early = 12
const beat = 0.62
const between = 11
// Notes, from the lowest: 0 Big, 2 Middle, 4 Small.
const weathers = { rain: [4, 4, 0], fog: [0, 2, 4], clear: [4, 2, 0] }

const hourLong = 75
const calmAir = { parts: [{ kind: null, share: 1 }], felt: new Map(), hurried: false }
const kindAt = (w, x, later) => {
  const seconds = (w.sky.day() * 24 + w.sky.clock() - sunsetHour) * hourLong + later
  const { weather } = forecastAt({ seconds, preview: {}, air: calmAir }, x)
  return weather === 'storm' ? 'rain' : weather
}

function answers(name, it, w) {
  if (weathers[name]) {
    w.set(it.land, name, false)
    w.sky.setWeather(name, 180)
    it.land.state.ordered = { name, at: w.time }
    if (!it.land.kept.concert) it.land.kept.concert = 1
    it.next = w.time + between
    return
  }
  if (name) return
  // Somebody in the audience is not convinced.
  const h = w.hero
  const x = h.x - h.dir * 130
  w.call('croak', x, h.y - 6, it, 60)
}

/** @type {any} */
const singing = sings({ order: [], to: 'croak', songs: weathers }).kind
const kind = {
  ...singing,
  start(it, w) {
    singing.start(it, w)
    it.score = []
    it.next = 0
    it.coming = null
  },
  step(it, w, dt) {
    singing.step(it, w, dt)
    it.voices ??= it.land.things.filter(
      (one) => one.size && one.note !== undefined && one.on !== undefined,
    )
    rehearse(it, w)
  },
}

function rehearse(it, w) {
  const [first] = it.score
  if (first && w.time >= first.at) {
    it.score.shift()
    const voice = it.voices.find((one) => one.note === first.note)
    if (voice) sing(voice, w)
  }
  if (w.ticks % 30 || it.score.length) return
  // They leave the word to whoever is just putting an order together.
  if (it.row.length || silent(it, w)) return
  const { x } = it
  const later = w.sky.asked() ? null : kindAt(w, x, early)
  if (later && it.coming !== null && later !== it.coming) {
    if (weathers[later]) perform(it, w, later)
    else if (it.coming === 'fog') perform(it, w, 'clear')
  }
  it.coming = later
  if (it.score.length || w.time < it.next) return
  const now = w.weather()
  const song = now === 'storm' ? 'rain' : now
  if (song === 'rain' || song === 'fog') perform(it, w, song)
}

function perform(it, w, name) {
  it.score = weathers[name].map((note, n) => ({ note, at: w.time + n * beat }))
  it.next = w.time + between + weathers[name].length * beat
}

/**
 * The ear of the hall. `songs` adds more of them: a signal with its notes.
 * @param {any} [options]
 */
export const choir = ({ songs = {}, ...rest } = {}) => ({
  ...sings({ order: [], to: 'croak', songs: { ...weathers, ...songs }, does: answers }),
  kind,
  ...rest,
})
