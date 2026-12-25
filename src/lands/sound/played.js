import { hz } from '../../frontier/audio/score.js'
import { notesOf, tuneOf } from '../kit/tunes.js'

// A tune comes out of a speaker the size of a coin, whoever plays it. The four
// voices of the score are still told apart by how sharp and how long they are.
const speakers = {
  flute: { cutoff: 1500, attack: 0.03, hold: 0.95 },
  harp: { cutoff: 2600, attack: 0.004, hold: 0.9, fall: true },
  reed: { cutoff: 1100, attack: 0.02, hold: 0.8 },
  bell: { cutoff: 3400, attack: 0.003, hold: 1.5, fall: true },
}

/** The tones of a called tune, or null when the name is not one. `only` stops after so many notes. */
export function played(call, only = Infinity) {
  const tune = tuneOf(call)
  if (!tune) return null
  const { hold, ...speaker } = speakers[tune.voice] ?? speakers.harp
  return notesOf(call)
    .slice(0, only)
    .map(({ at, long, key }) => ({
      ...speaker,
      wave: 'square',
      hz: hz(key),
      delay: at,
      duration: Math.max(0.08, long * hold),
      gain: 0.042,
    }))
}

/** Any other sound as the same speaker gives it back: no depth, no brightness, half as loud. */
export const recorded = (tones) =>
  tones.map((one) => ({
    ...one,
    hz: Math.max(one.hz, 240),
    to: Math.max(one.to ?? one.hz, 240),
    band: one.wave === 'noise' ? Math.max(one.band ?? 1, 2) : undefined,
    cutoff: Math.min(one.cutoff ?? 1900, 1900),
    gain: one.gain * 0.6,
  }))
