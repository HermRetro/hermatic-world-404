import { hz, pitch } from '../../frontier/audio/score.js'

// Who plays, and how. An instrument is a wave, how bright it is (`cutoff`), how
// slowly it speaks (`attack`), how many eighths a note lasts (`length`), how much
// of the octave above it has (`over`) and how far a second reed beside the first
// is out of tune with it (`two`).
export const flute = { wave: 'triangle', cutoff: 1500, attack: 0.11, length: 3.8 }
export const wood = { wave: 'triangle', cutoff: 980, attack: 0.03, length: 2.4 }
export const harp = { wave: 'triangle', cutoff: 2900, attack: 0.008, length: 2.6 }
export const reed = { wave: 'square', cutoff: 760, attack: 0.06, length: 2.2 }
export const clarinet = { wave: 'square', cutoff: 560, attack: 0.05, length: 3 }
export const accordion = { wave: 'square', cutoff: 820, attack: 0.09, length: 3, two: 0.005 }
export const organ = { wave: 'square', cutoff: 640, attack: 0.16, length: 5, over: 0.2 }
export const box = { wave: 'sine', cutoff: 5200, attack: 0.004, length: 2.2, over: 0.4 }
export const bell = { wave: 'sine', cutoff: 4200, attack: 0.006, length: 5, over: 0.28 }
export const celesta = { wave: 'sine', cutoff: 4600, attack: 0.005, length: 3, over: 0.35 }
export const vibraphone = { wave: 'sine', cutoff: 3000, attack: 0.008, length: 6, over: 0.12 }
export const piano = { wave: 'triangle', cutoff: 1500, attack: 0.006, length: 3.2, over: 0.16 }
export const glasses = { wave: 'sine', cutoff: 3600, attack: 0.38, length: 7, over: 0.14 }
export const plucked = { wave: 'triangle', cutoff: 2100, attack: 0.006, length: 2.2, over: 0.1 }
export const choir = { wave: 'triangle', cutoff: 700, attack: 0.5, length: 7 }

// The drums. `pan` puts one to a side, otherwise they change hands.
export const knock = { hz: 150, to: 92, duration: 0.09, gain: 0.05 }
export const heart = { hz: 105, to: 48, duration: 0.17, gain: 0.07 }
export const tap = { wave: 'noise', cutoff: 1500, duration: 0.035, gain: 0.03 }
export const shaker = { wave: 'noise', cutoff: 5200, duration: 0.05, gain: 0.016 }
export const drop = { hz: 900, to: 1500, duration: 0.05, gain: 0.018 }
export const tick = { wave: 'triangle', hz: 1480, to: 1420, duration: 0.04, gain: 0.016, pan: 0.5 }
export const tock = { wave: 'triangle', hz: 620, to: 580, duration: 0.05, gain: 0.02, pan: -0.5 }
export const brush = { wave: 'noise', cutoff: 2600, duration: 0.14, gain: 0.012, attack: 0.05 }
export const pencil = { wave: 'noise', cutoff: 3800, duration: 0.03, gain: 0.02 }

/** What comes out of the console in her hands, whoever played it. */
export const speaker = { wave: 'square', cutoff: 1050, attack: 0.005, length: 1.6, over: 0, two: 0 }

const longest = 7.8
const lasting = (eighths, eighth) => Math.min(longest, eighths * eighth)

/** A note of the tune in someone's voice, with the soft partial above it that bells have. */
export function sung(voice, step, eighth, gain, under = 0) {
  const { wave, attack, cutoff, length, over = 0, two = 0, shift = 0 } = voice
  const note = {
    wave,
    attack,
    hz: hz(pitch(step + shift)),
    duration: lasting(length, eighth),
    cutoff: cutoff * (1 - 0.55 * under),
    gain: two ? gain * 0.6 : gain,
  }
  const notes = [note]
  if (over) notes.push({ ...note, hz: note.hz * 2, gain: gain * over, duration: note.duration * 0.55 })
  if (two) notes.push({ ...note, hz: note.hz * (1 + two) })
  return notes
}

// What lies under the tune. `n` counts from the beginning of the bar.
const floors = {
  // One low note to each bar, and a soft one over it.
  bass: (n, root, eighth) =>
    n
      ? []
      : [
          { hz: hz(root - 12), gain: 0.085, attack: 0.08, duration: lasting(7.9, eighth) },
          {
            hz: hz(root + 7),
            wave: 'triangle',
            gain: 0.03,
            attack: 0.4,
            duration: lasting(9, eighth),
            pan: -0.28,
          },
        ],
  // A held tone that is always there.
  drone(n, root, eighth) {
    if (n) return []
    const low = { hz: hz(root - 12), gain: 0.085, attack: 0.9, duration: lasting(11, eighth) }
    return [low, { ...low, hz: hz(root), wave: 'triangle', cutoff: 380, gain: 0.04, attack: 1.2 }]
  },
  // Plucked, on the first beat and before the last.
  pluck(n, root, eighth) {
    if (n !== 0 && n !== 5) return []
    const key = n ? root + 7 : root
    return [
      { hz: hz(key - 12), gain: 0.085, attack: 0.012, duration: 2.6 * eighth },
      { hz: hz(key), wave: 'triangle', cutoff: 700, gain: 0.03, attack: 0.008, duration: 1.4 * eighth },
    ]
  },
  // One low, two high.
  waltz(n, root, eighth) {
    if (!n) return [{ hz: hz(root - 12), gain: 0.08, attack: 0.014, duration: 3.4 * eighth }]
    if (n !== 2 && n !== 4) return []
    return [7, 12].map((up, i) => ({
      hz: hz(root + up),
      wave: 'triangle',
      cutoff: 900,
      gain: 0.02,
      attack: 0.01,
      duration: 1.5 * eighth,
      pan: i ? -0.1 : -0.3,
    }))
  },
  // A whole chord held by many, an octave under where it would be bright.
  strings(n, root, eighth) {
    if (n) return []
    return [-12, 0, 7].map((up, i) => ({
      hz: hz(root + up),
      wave: 'sawtooth',
      cutoff: 420,
      gain: [0.045, 0.03, 0.024][i],
      attack: 1.1,
      duration: lasting(11, eighth),
      pan: [0, -0.4, 0.4][i],
    }))
  },
}

/** The ground of one eighth. */
export const floor = (kind, n, root, eighth, loud) =>
  (floors[kind]?.(n, root, eighth) ?? []).map((one) => ({ ...one, gain: one.gain * loud }))

/** The drums of one eighth: `x` strikes, `-` only while she moves. */
export function drums(beat, n, moving, loud = 1) {
  return beat.flatMap(([{ pan = n % 2 ? 0.18 : -0.12, ...drum }, signs]) => {
    const sign = signs[n % signs.length]
    const strong = loud * (sign === 'x' ? 0.75 + 0.35 * moving : sign === '-' ? moving : 0)
    return strong > 0.08 ? [{ attack: 0.003, ...drum, gain: drum.gain * strong, pan }] : []
  })
}
