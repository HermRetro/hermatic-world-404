// The same hands play by the lake, on the voyage and away from the road.
// An octave speaks first on a string, later on a pipe. Two reeds beat slowly.
export const flute = {
  wave: 'triangle',
  cutoff: 1420,
  attack: 0.12,
  length: 3.8,
  over: 0.13,
  bloom: true,
}
export const harp = { wave: 'triangle', cutoff: 2150, attack: 0.009, length: 3.4, over: 0.27 }
export const reed = { wave: 'triangle', cutoff: 960, attack: 0.055, length: 2.5, two: 0.003 }
export const bell = { wave: 'sine', cutoff: 3100, attack: 0.009, length: 4.6, over: 0.22 }

export function soundOf(voice, hz, eighth, gain, shade, at) {
  const { wave, attack, cutoff, length, over = 0, two = 0, bloom = false } = voice
  // Slight changes of pressure, never a change of pitch or of the clock.
  const hand = Math.sin(at * 1.71 + hz * 0.07)
  const duration = Math.min(7.8, length * eighth * (1 + 0.07 * hand))
  const level = gain * (1 + 0.08 * hand) * Math.min(1, Math.sqrt(620 / hz))
  const note = {
    wave,
    hz,
    duration,
    attack: Math.min(duration * 0.7, attack * (1 - 0.14 * hand)),
    cutoff: cutoff * (1 + 0.09 * hand) * (1 - 0.55 * shade),
    gain: level * (two ? 0.66 : 1),
  }
  const notes = [note]
  if (two) notes.push({ ...note, hz: hz * (1 + two), attack: note.attack * 1.2, gain: level * 0.49 })
  if (over && hz < 1050) {
    const long = duration * (bloom ? 0.86 : 0.38)
    notes.push({
      ...note,
      hz: hz * 2,
      attack: Math.min(long * 0.8, bloom ? note.attack * 1.85 : 0.006),
      gain: level * over,
      duration: long,
    })
  }
  return notes
}

// A ninth above F sharp would introduce G sharp.
export const above = (root, step) => root + (root % 12 === 6 && step === 14 ? 12 : step)
