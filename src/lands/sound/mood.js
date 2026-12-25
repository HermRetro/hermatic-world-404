import { clamp } from '@hermretro/hermatic-engine/core/math'
import { toward } from '../kit/numbers.js'
import { quoted } from './phrases.js'
import { tunes } from '../kit/tunes.js'

// What a land does to its music. A land says it as `music(w, land)`, a room as
// `music`, either a list like the one below or a function that returns one:
//
//   music: (w) => ({ mix: { lead: 0, second: 1 }, swap: false, rate: 1, shift: 0, tune: null, room: 'hall' })
//
//   mix    how loud `lead`, `second`, `floor`, `beat` and `run` are, 0 to 1, or one number for all five
//   wind   how much of the outside wind reaches her here
//   tock   how much of the low clock stroke remains under the beat
//   stays  how much of it stays while she sits and her headphones slip, 0 to 1
//   whole  how much is heard of the notes this place leaves out. At 0.5 the missing beat returns.
//   swap   tune and bass change places, true or anything between 0 and 1
//   room   what it is heard through: 'near', 'hall', 'far', 'wall' or 'speaker'
//   rate   0.5 to 1.25 times as fast, from the next bar
//   shift  steps of the scale higher or lower, from the next bar
//   tune   another order of phrases, or the name of a tune she can play, from the next bar
//
// A room overrules its land, and the land its place in places.js. Whatever can
// be louder or softer glides there within a second, so nothing ever jumps.
const parts = ['lead', 'second', 'floor', 'beat', 'run']
/** What music can be heard through. */
export const heardThrough = {
  near: { dull: 1, loud: 1, echo: 0, speaker: 0 },
  hall: { dull: 0.8, loud: 0.9, echo: 0.35, speaker: 0 },
  far: { dull: 0.4, loud: 0.45, echo: 0.25, speaker: 0 },
  wall: { dull: 0.22, loud: 0.6, echo: 0, speaker: 0 },
  speaker: { dull: 1, loud: 0.7, echo: 0, speaker: 1 },
}

const allOf = (level) => Object.fromEntries(parts.map((part) => [part, level]))
const mixOf = (mix) => (typeof mix === 'number' ? allOf(mix) : mix)
const askedOf = (music, w, land) => (typeof music === 'function' ? music(w, land) : music) ?? {}
const known = new Map()
// The same notes always are the same list, so that a tune that goes on is not begun again
// because a land wrote it down anew.
function tuneOf(tune) {
  if (!tune) return null
  const key = JSON.stringify(tune)
  if (!known.has(key)) known.set(key, typeof tune === 'string' ? [quoted(tunes[tune])] : tune)
  return known.get(key)
}

/** How a place sounds while nobody asks for anything. */
export const calm = (place) => ({
  mix: { ...allOf(1), ...place?.mix },
  whole: 0,
  stays: 0,
  tock: 1,
  wind: 1,
  swap: 0,
  rate: 1,
  shift: 0,
  tune: null,
  ...heardThrough.near,
})

/** Keeps the mood of the music. Every step returns the same object, a little further on. */
export function moods() {
  let place = null
  const mood = calm(null)

  /** `land` is the land she is in, or nothing on the way between two. `room` is her room in it. */
  return function step(dt, at, w, land, room) {
    const wide = askedOf(land?.def.music, w, land)
    const close = askedOf(room?.music, w, land)
    const asked = { whole: 0, stays: 0, swap: 0, rate: 1, shift: 0, room: 'near', ...wide, ...close }
    const mix = { ...allOf(1), ...at.mix, ...mixOf(wide.mix), ...mixOf(close.mix) }
    // Another place begins with a piece of its own and has nothing to glide from.
    const most = at === place ? dt : 1
    place = at
    for (const part of parts) mood.mix[part] = toward(mood.mix[part], clamp(mix[part], 0, 1), most)
    mood.whole = toward(mood.whole, clamp(asked.whole, 0, 1), most)
    mood.wind = toward(mood.wind, clamp(asked.wind ?? 1, 0, 1), most)
    mood.tock = toward(mood.tock, clamp(asked.tock ?? 1, 0, 1), most)
    mood.stays = toward(mood.stays, clamp(asked.stays, 0, 1), most)
    mood.swap = toward(mood.swap, clamp(Number(asked.swap), 0, 1), most)
    for (const [name, value] of Object.entries(heardThrough[asked.room] ?? heardThrough.near))
      mood[name] = toward(mood[name], value, most)
    mood.rate = clamp(asked.rate, 0.5, 1.25)
    mood.shift = Math.round(asked.shift)
    mood.tune = tuneOf(asked.tune)
    return mood
  }
}
