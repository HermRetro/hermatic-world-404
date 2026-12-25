import { animals } from './voices/animals.js'
import { bells } from './voices/bells.js'
import { feet } from './voices/feet.js'
import { hands } from './voices/hands.js'
import { machines } from './voices/machines.js'
import { page } from './voices/page.js'
import { people } from './voices/people.js'
import { hit, hz, keyOf } from './voices/shapes.js'
import { stuff } from './voices/stuff.js'
import { tools } from './voices/tools.js'
import { weather } from './voices/weather.js'

// A voice for every name the lands call out. They lie in families, one file each,
// and every family says three things about its voices:
//
//   voices  `({ r, n, long }) => tones`: `r()` is a little chance, `n` the step of the scale
//           the thing was given (its `note`), `long` the seconds it asked for, if any
//   loud    how much louder or softer each is played than it is written, so that all of them stand
//           about as far forward as the music, and small things a little behind
//   same    other words for the same things. A name may be several words: `iron gate`, `birdCall`
export { keyOf }
const families = [stuff, hands, machines, weather, animals, people, bells, tools, page, feet]
const joined = (part) => Object.assign({}, ...families.map((family) => family[part]))

/** @type {Record<string, (note: { r: () => number, n: number, long: number }) => any[]>} */
export const voices = joined('voices')
const loudness = joined('loud')
const same = joined('same')
const words = new Map(
  Object.entries(same).flatMap(([name, list]) => list.split(' ').map((word) => [word, name])),
)

const known = (word) =>
  Object.hasOwn(voices, word) ? word : (words.get(word) ?? words.get(word.replace(/s$/, '')))

function guess(name) {
  const whole = known(name) ?? known(name.toLowerCase())
  if (whole) return whole
  const parts = name
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .toLowerCase()
    .split(/[^a-z]+/)
    .filter((part) => part.length > 2)
  // The last word says what happens, the ones before it to what.
  for (const part of parts.reverse()) {
    const plain = known(part) ?? known(part.replace(/(ing|ed|es|s|y)$/, ''))
    if (plain) return plain
  }
  for (const part of parts)
    for (const voice of Object.keys(voices))
      if (part.length > 3 && voice.length > 3 && (part.startsWith(voice) || part.endsWith(voice)))
        return voice
  return null
}

const guesses = new Map()
/** The voice a name is sung with, or null when nothing in the name says anything. */
export function voiceNamed(name) {
  if (!guesses.has(name)) guesses.set(name, guess(name))
  return guesses.get(name)
}

const sumOf = (name) => {
  let n = 7
  for (const letter of name) n = (n * 31 + letter.charCodeAt(0)) >>> 0
  return n
}

// Nobody has a voice for it yet: two soft notes on wood, always the same two for the same name.
function stranger(name) {
  const sum = sumOf(name)
  const first = keyOf((sum % 7) - 2)
  const second = keyOf(((sum >> 4) % 7) - 1)
  return [first, second].map((key, i) =>
    hit(hz(key), 0.24, 0.05 - i * 0.012, {
      wave: 'triangle',
      to: hz(key),
      cutoff: 1900,
      delay: i * 0.09,
    }),
  )
}

/**
 * The tones of a named sound. A name without a voice gets two quiet notes of its own; only `silence` has none.
 *
 * - `note`      a step of the five-note scale for everything that rings, sings or hops
 * - `pitch`     1 as it is, 2 an octave higher: small things and high voices
 * - `duration`  how long it lasts, for what can be held: `hum`, `wind`, `motor`, `organ`, `slither`, `rewind`
 * @param {string} name
 * @param {{ r?: () => number, note?: number, pitch?: number, duration?: number }} [options]
 */
export function voiceOf(name, { r = () => 0.5, note = 0, pitch: high = 1, duration = undefined } = {}) {
  const voice = voiceNamed(name)
  // Voices that sing stay on the scale when they are higher or lower.
  const steps = voice === 'voice' || voice === 'talk' ? Math.round(5 * Math.log2(high)) : 0
  const tones = voice ? voices[voice]({ r, n: note + steps, long: duration }) : stranger(name)
  const loud = loudness[voice] ?? 1
  // Pressure changes the colour of a second strike. Its fundamental,
  // rhythm and the distance between the notes of a call stay fixed.
  const pressure = r() - 0.5
  const rise = steps ? 1 : high
  return tones.map((one, i) => ({
    ...one,
    hz: one.hz * rise,
    to: (one.to ?? one.hz) * rise,
    gain: one.gain * loud * (1 + pressure * (i ? -0.24 : 0.14)),
    attack: (one.attack ?? 0.004) * (1 - 0.27 * pressure),
  }))
}

/** The same sound from far behind the picture: slow, low and soft at the edges. */
export const behind = (tones) =>
  tones.map((one) => ({
    ...one,
    hz: one.hz * 0.62,
    to: (one.to ?? one.hz) * 0.62,
    duration: Math.min(7, one.duration * 1.9),
    attack: Math.max(0.05, (one.attack ?? 0.01) * 2.5),
    delay: (one.delay ?? 0) * 1.8,
    cutoff: Math.min(one.cutoff ?? 700, 700),
  }))
