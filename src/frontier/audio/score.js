import { above, bell, flute, harp, reed, soundOf } from './players.js'

// A two-bar call crosses the lake. Each place answers in the same D major
// pentatonic scale, so changing regions needn't interrupt a ringing note.
const scale = [62, 64, 66, 69, 71]
export function pitch(degree) {
  const octave = Math.floor(degree / scale.length)
  return scale[degree - octave * scale.length] + 12 * octave
}
export const hz = (midi) => 440 * 2 ** ((midi - 69) / 12)

// Eighth-note positions within each pair of bars, in scale degrees.
export const melody = [
  { 0: 0, 3: 3, 5: 2, 7: 1, 10: 0, 12: -1 },
  { 2: 1, 4: 2, 5: 3, 8: 1, 11: -2 },
  { 0: 0, 3: 3, 5: 2, 7: 1, 10: 4, 12: 3, 14: 2 },
  { 1: 1, 4: -2, 6: -1, 8: 0 },
  { 0: 4, 2: 5, 5: 3, 8: 2, 11: 0, 13: 1 },
  { 0: 2, 3: 1, 6: 0, 9: -1, 12: -2 },
  { 0: 0, 3: 3, 5: 4, 7: 5, 10: 3, 12: 2 },
  { 1: 1, 3: 2, 5: 1, 8: 0 },
]
export const bass = [50, 43, 47, 45, 50, 43, 45, 50, 47, 42, 43, 45, 47, 43, 45, 50]

function theme(voice, shift, surface, water = 0, wind = 1) {
  return { voice, shift, surface, water, wind }
}

export const themes = {
  'whispering-pines': theme(flute, -1, 'grass'),
  'sunset-lake': theme(harp, 0, 'grass'),
  'twilight-ruins': theme(reed, -2, 'stone'),
  'crystal-caverns': theme(bell, 2, 'stone', 0.22, 0.2),
  'moonlit-heights': theme(flute, 3, 'snow', 0, 1.55),
  observatory: theme(bell, 5, 'stone'),
  hollow: theme(bell, -4, 'stone'),
  coast: theme(flute, 0, 'sand', 0.72, 1.35),
  drowned: theme(bell, -5, 'water', 0.95),
  shore: theme(harp, 2, 'wood', 0.5),
  basin: theme(bell, 0, 'stone', 0, 1.25),
  rail: theme(reed, 0, 'metal'),
  frost: theme(harp, 4, 'snow', 0, 1.5),
  cloud: theme(flute, 5, 'wood', 0, 1.8),
  glass: theme(bell, 4, 'ice'),
  amber: theme(reed, 2, 'grass'),
  ember: theme(harp, -2, 'dirt'),
  root: theme(flute, -4, 'mud', 0.13),
  silent: theme(bell, 3, 'stone', 0, 0.35),
}

// Pip's signal is two short flashes and a long one. It also closes the score.
export function signal(key, unit, gain) {
  return [0, 7, 12].map((interval, i) => ({
    hz: hz(key + interval),
    wave: 'triangle',
    delay: i * unit,
    duration: (i === 2 ? 4 : 0.78) * unit,
    gain,
  }))
}

// When a square has found its way back, one more player knows the answer.
// At first only the long last note, then the approach to it, finally the pickup.
export function answer(home, beat, root, eighth, gain) {
  if (!home || !gain) return []
  const i = [0, 3, 5].indexOf(beat)
  if (i < 0 || (i === 1 && home < 4) || (i === 0 && home < 12)) return []
  return [
    {
      wave: 'triangle',
      hz: hz(above(root, [12, 14, 7][i])),
      pan: -0.45,
      gain: gain * (0.72 + 0.28 * Math.min(1, home / 24)),
      duration: Math.min(5, eighth * [4, 2.5, 5][i]),
      attack: 0.17,
      cutoff: 980,
    },
  ]
}

// Four statements, each with a different space after it. The train runs through.
const song = bass.length * 8
const spaces = [32, 16, 48, 0]
const cycle = spaces.reduce((sum, rest) => sum + song + rest, 0)
function passage(tick) {
  let at = tick % cycle
  for (const [part, rest] of spaces.entries()) {
    if (at < song + rest) return { part, at }
    at -= song + rest
  }
}

export function score(tick, { theme, night, intensity, ride, interior, rain = 0, home = 0 }, eighth) {
  const { part, at } = passage(tick)
  if (at >= song && !ride) return []
  const time = at % song
  const bar = Math.floor(time / 8)
  const beat = time % 8
  const root = bass[bar]
  const notes = []
  const quiet = theme === themes.silent
  if (!beat && !quiet && (ride || part !== 1 || bar % 2 === 0)) {
    notes.push(
      { hz: hz(root - 12), gain: 0.073, attack: 0.1, duration: 7.9 * eighth },
      {
        hz: hz(root + 7),
        wave: 'triangle',
        gain: 0.04,
        attack: 0.36,
        duration: 9 * eighth,
        pan: -0.28,
      },
    )
  }

  if (bar === bass.length - 1 && beat === 2) notes.push(...signal(quiet ? 74 : 62, eighth, 0.036))
  const degree = melody[Math.floor(bar / 2)][time % 16]
  if (degree !== undefined && (!quiet || !beat)) {
    const key = pitch(degree + theme.shift)
    const gain = (0.073 - 0.014 * night) * (part === 2 ? 0.87 : 1)
    const shade = Math.min(1, interior * 0.7 + night * 0.26 + rain * 0.36)
    const notesOf = soundOf(theme.voice, hz(key), eighth, gain, shade, tick)
    notes.push(...notesOf.map((one) => ({ ...one, pan: 0.18 })))
    // The upper partial separates into a distant echo as evening falls.
    if (night > 0.05)
      notes.push({
        hz: hz(key + 12),
        attack: 0.08,
        duration: 2.5 * eighth,
        pan: -0.42,
        gain: gain * 0.19 * night,
        delay: night * eighth,
      })
    if (rain > 0.1 && !quiet && !(beat % 2))
      notes.push({
        hz: hz(key - 12),
        attack: 0.05,
        gain: 0.03 * rain,
        duration: 3 * eighth,
        delay: eighth * 0.5,
        pan: -0.24,
      })
  }
  if (!quiet && bar % 2) notes.push(...answer(home, beat, root, eighth, 0.034))

  if (intensity > 0.05 && !quiet && (ride || part !== 2)) {
    if (ride || (beat % 2 && (part !== 1 || beat === 3)))
      notes.push({
        hz: hz(above(root, [0, 7, 12, 19, 7, 14, 12, 7][beat])),
        wave: 'triangle',
        cutoff: 1200,
        duration: 1.35 * eighth,
        gain: 0.037 * intensity,
        pan: beat < 4 ? -0.32 : 0.32,
      })
    if (ride === 'train' && beat % 2 === 0) {
      const rail = {
        wave: 'noise',
        cutoff: 3400,
        duration: 0.065,
        attack: 0.002,
        gain: 0.042 * intensity,
      }
      notes.push(rail, { ...rail, delay: eighth * 0.36, cutoff: 1900 })
    }
    if (beat === 0 || beat === 3 || beat === 6)
      notes.push({ hz: 120, to: 48, attack: 0.004, duration: 0.16, gain: 0.063 * intensity })
  }
  return notes
}
