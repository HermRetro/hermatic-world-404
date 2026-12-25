import { hz } from '../../frontier/audio/score.js'
import { airs } from './airs.js'
import { phrases } from './phrases.js'
import { places } from './places.js'
import { behind, keyOf, voiceOf } from './voices.js'

const eighth = 30 / 82
const swell = 6
const held = 7.8

// A sound that comes on a beat keeps to it. Everything else comes when it likes.
const steady = (every) => Math.abs(every / eighth - Math.round(every / eighth)) < 0.02

/** Whether a small sound belongs to this hour and weather. */
function now(when, { night, rain, gust }) {
  if (when === 'night') return night > 0.5
  if (when === 'day') return night < 0.4 && rain < 0.4
  if (when === 'wind') return gust > 0.36
  return !when || rain > 0.3
}

/**
 * Keeps the small sounds of a place going. `r` is a little chance.
 * @param {{ play: Function }} out
 * @param {() => number} r
 */
export function airAround(out, r) {
  let air = null
  let waits = []
  let untilBreath = 0
  let untilHum = 0
  let untilNote = 0
  let sent = 0
  let sitting = 0
  let untilVisitor = 0
  let space = 0

  function enter(next) {
    air = next
    sitting = space = 0
    untilVisitor = 9 + 9 * r()
    untilBreath = untilHum = 0
    waits = (air.small ?? []).map(([, every]) => every * (0.25 + 0.75 * r()))
  }

  // Long breaths that lie half over one another, so there is no seam between them.
  function breathe({ gust }) {
    const [pitch, band, level] = air.breath
    const from = pitch * (0.8 + 0.4 * r())
    out.play(
      [
        {
          wave: 'noise',
          hz: from,
          to: pitch * (0.8 + 0.4 * r()) * (1 + 0.4 * gust),
          band,
          duration: swell,
          attack: swell / 2,
          gain: level * (0.8 + 0.4 * r()) * (1 + gust),
        },
      ],
      { gain: 1, pan: (r() * 2 - 1) * 0.5 },
      'ambience',
    )
  }

  function drone() {
    const [key, level] = air.hum
    const one = { duration: held, attack: held / 2, gain: level }
    out.play(
      [
        { ...one, hz: hz(key) },
        { ...one, hz: hz(key + 12) * 1.003, gain: level * 0.4, wave: 'triangle', cutoff: 500 },
      ],
      { gain: 1 },
      'ambience',
    )
  }

  function little([name, , level = 0.5], around) {
    const far = name.startsWith('behind:')
    const distance = far ? 0.68 + 0.18 * r() : 0.12 + 0.47 * r()
    const word = far ? name.slice(7) : name
    const tones = voiceOf(word, { r, note: Math.floor(r() * 5) })
    out.play(
      far ? behind(tones) : tones,
      {
        gain: level * (0.85 - distance * 0.47),
        pan: (r() < 0.5 ? -1 : 1) * distance,
        cutoff: 13000 * 0.18 ** distance,
        tail: around.tail,
      },
      'ambience',
    )
  }

  // The dead channel still carries the song, for whoever sits down and listens.
  function transmit(dt, { quiet }) {
    untilNote -= dt
    if (untilNote > 0) return
    untilNote += eighth
    const { tune, lead } = places.deadair
    const step = phrases[tune[Math.floor(sent / 16) % tune.length]].notes[sent++ % 16]
    if (step === undefined || quiet < 0.5) return
    const pitch = hz(keyOf(step + lead.shift))
    out.play(
      [
        { hz: pitch, wave: 'triangle', duration: 0.7, attack: 0.02, gain: 0.05, fall: true },
        { hz: pitch * 2, wave: 'noise', band: 14, duration: 0.5, gain: 0.03, attack: 0.05 },
      ],
      { gain: quiet, pan: 0.1, cutoff: 2600, tail: 0.25 },
      'ambience',
    )
  }

  /** `around` is `{ air, night, rain, gust, quiet, tail }`. Returns how much music is left here. */
  return function step(dt, around) {
    const next = typeof around.air === 'object' ? around.air : (airs[around.air] ?? airs.cave)
    if (next !== air) enter(next)
    if (air.breath && (untilBreath -= dt) <= 0) {
      untilBreath = swell / 2
      breathe(around)
    }
    if (air.hum && (untilHum -= dt) <= 0) {
      untilHum = held / 2
      drone()
    }
    // Let the small sounds leave space for one another. The train, the
    // clock and any beat a land has written keep their own time.
    space -= dt
    if (around.quiet > 0.96) sitting += dt
    else if (sitting) {
      sitting = 0
      untilVisitor = 9 + 9 * r()
    }
    if (air.after && sitting >= untilVisitor && space <= 0) {
      little([air.after, 0, 0.67], around)
      untilVisitor = sitting + 38 + 42 * r()
      space = 1.5
    }
    for (const [i, one] of (air.small ?? []).entries()) {
      const every = one[1]
      // Whoever sits still is forgotten, and the place goes back to what it was doing.
      const exact = steady(every)
      waits[i] -= exact ? dt : dt * (1 + 0.65 * around.quiet)
      if (waits[i] > 0) continue
      waits[i] = exact ? waits[i] + every : every * (0.55 + 0.9 * r())
      if (!now(one[3], around) || (!exact && space > 0)) continue
      little(one, around)
      if (!exact) space = 0.44 + 0.48 * r()
    }
    if (air === airs.dead) transmit(dt, around)
    return air.music ?? 1
  }
}
