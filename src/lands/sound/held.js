import { hz } from '../../frontier/audio/score.js'
import { arrive } from './hearing.js'
import { keyOf } from './voices.js'

// Sounds that last as long as somebody asks for them in every step:
//
//   w.hold('wire', { id: it.id, pitch: 2.5, gain: tight, x: it.x, y: it.y })
//
// Each is a handful of tones that go on. How high and how loud follows whoever
// asks, forwards and backwards alike, and it is gone a tenth of a second after
// the last time. `pitch` counts steps of the scale and may lie between two.

// Between two steps of the scale it slides from one to the other.
function height(pitch) {
  const low = Math.floor(pitch)
  return hz(keyOf(low) + (keyOf(low + 1) - keyOf(low)) * (pitch - low))
}
const air = (middle, gain, band = 1) => ({ wave: 'noise', hz: middle, gain, band })
const ease = (u) => u * u * (3 - 2 * u)
const clear = (hz) => ease(Math.max(0, Math.min(1, (700 - hz) / 180)))

// Let a rising overtone fade away without taking its oscillator out of the list.
const over = (base, parts, gains, more) =>
  parts.map((part, i) => {
    const hz = base * part
    const soft = clear(hz)
    return { hz, gain: gains[i] * soft, ...more }
  })

// Give the high end of the slide to a lower pipe without changing
// oscillators while it sounds.
function rounded(base, gain, second, part, lower, more = undefined) {
  return over(base, [1, part, lower], [gain, second, gain * (1 - clear(base))], more)
}

// Eight chords that lead from one into the next. The ninth would be the first again.
const chords = [
  [50, 57, 62, 66],
  [47, 54, 62, 66],
  [43, 55, 62, 71],
  [45, 57, 64, 69],
  [50, 57, 66, 69],
  [43, 55, 59, 74],
  [47, 54, 61, 66],
  [45, 52, 64, 73],
]
// Even and odd chords have tones of their own, so one always changes while it is silent.
function chord({ at }) {
  const n = Math.floor(at)
  const u = ease(at - n)
  const [even, odd] = n % 2 ? [n + 1, n] : [n, n + 1]
  return [even, odd].flatMap((which) => {
    const loud = which === n ? 1 - u : u
    return chords[((which % 8) + 8) % 8].flatMap((key, i) => [
      { wave: 'sawtooth', hz: hz(key) * 1.002, cutoff: 480, gain: 0.02 * loud },
      { hz: hz(i < 2 ? key + 12 : key), gain: [0.012, 0.01, 0.009, 0.008][i] * loud },
    ])
  })
}

/**
 * What can be held. `pitch` and `at` come from whoever asks. The list has to be equally long every time.
 * @type {Record<string, (how: { pitch: number, at: number }) => any[]>}
 */
export const holds = {
  // Strings and glass, eight chords long: `at` 0 to 8 and round again.
  chord,
  // A low tone that is just there.
  drone: ({ pitch }) => [
    { hz: height(pitch - 10), gain: 0.07 },
    ...over(height(pitch - 5), [1.003], [0.03], { wave: 'triangle', cutoff: 420 }),
  ],
  // A wire in the wind, or under a load.
  wire: ({ pitch }) => over(height(pitch - 5), [1, 2.004, 0.5], [0.045, 0.022, 0.01]),
  // Thinner, for a thread that is held between two fingers.
  thread: ({ pitch }) =>
    rounded(height(pitch - 5), 0.03, 0.012, 2.01, 0.5, { wave: 'triangle', cutoff: 1000 }),
  // A wet finger on the rim of a glass.
  glass: ({ pitch }) => over(height(pitch - 5), [0.5, 1], [0.017, 0.031]),
  // Somebody hums with her mouth shut.
  hum: ({ pitch }) => rounded(height(pitch - 5), 0.05, 0.02, 2, 0.5, { wave: 'triangle', cutoff: 800 }),
  // The low pipe takes over as the top stop runs out of breath.
  organ: ({ pitch }) => rounded(height(pitch), 0.04, 0.018, 2, 0.25),
  // Wheels in a housing: the faster, the higher.
  motor: ({ pitch }) => [
    { wave: 'sawtooth', hz: height(pitch - 15), cutoff: 260, gain: 0.07 },
    { wave: 'triangle', hz: height(pitch - 10) * 1.006, cutoff: 700, gain: 0.03 },
    air(700, 0.01, 1.4),
  ],
  // Something round on hard ground.
  rolling: ({ pitch }) => [
    { wave: 'triangle', hz: height(pitch - 14), cutoff: 220, gain: 0.05 },
    air(height(pitch - 6), 0.045, 1.6),
  ],
  // Air that moves, water that runs, sand that slides, a set without a programme.
  wind: ({ pitch }) => [air(height(pitch - 2), 0.05, 2), air(height(pitch - 5), 0.03, 1)],
  water: ({ pitch }) => [air(height(pitch + 7), 0.03, 0.7), air(height(pitch - 1), 0.03, 1)],
  sand: ({ pitch }) => [air(height(pitch + 15), 0.02, 0.6), air(height(pitch + 5), 0.014, 1)],
  radio: ({ pitch }) => [
    air(height(pitch + 10), 0.02, 0.5),
    { hz: height(pitch), gain: 0.004 * clear(height(pitch)) },
  ],
  // Wood under more than it likes.
  strain: ({ pitch }) => [
    { wave: 'sawtooth', hz: height(pitch - 15), cutoff: 380, gain: 0.07 },
    { wave: 'sawtooth', hz: height(pitch - 15) * 1.013, cutoff: 300, gain: 0.05 },
  ],
}

const most = 6

/** Passes on what is held to the way out, the loudest first. `hushed` is how much of it is left. */
export function sustain(out) {
  let sounding = new Set()
  return function step(w, h, hushed = 1) {
    const wanted = []
    for (const [key, { sound, pitch, gain, at = 0, x, y, range }] of w.held) {
      const place = x === undefined ? { gain: 1, pan: 0, cutoff: 16000 } : arrive(w, h, { x, y, range })
      const loud = (place?.gain ?? 0) * Math.min(1, Math.max(0, gain)) * hushed
      if (loud > 0.002)
        wanted.push({ key, tones: (holds[sound] ?? holds.drone)({ pitch, at }), loud, place })
    }
    wanted.sort((a, b) => b.loud - a.loud)
    const now = new Set()
    for (const { key, tones, loud, place } of wanted.slice(0, most)) {
      out.hold(key, tones, { ...place, gain: loud })
      now.add(key)
    }
    for (const key of sounding) if (!now.has(key)) out.release(key)
    sounding = now
  }
}
