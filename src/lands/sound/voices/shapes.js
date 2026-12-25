import { hz, pitch } from '../../../frontier/audio/score.js'

// What a voice is made of: a few tones, struck, brushed or blown.
export { hz }

/** A step of the five-note scale as a MIDI key: 0 is the D above middle C, 5 the next one. */
export const keyOf = (step) => pitch(Math.round(step))

/** Struck: starts at once and dies away. */
export const hit = (pitch, duration, gain, more) => ({
  hz: pitch,
  to: pitch * 0.72,
  duration,
  gain,
  fall: true,
  ...more,
})
/** The scrape and dust of a blow. */
export const grit = (pitch, duration, gain, more) => ({
  wave: 'noise',
  hz: pitch,
  duration,
  gain,
  fall: true,
  band: 1.1,
  ...more,
})
/** Air, cloth, sand: comes and goes. */
export const breath = (pitch, duration, gain, more) => ({
  wave: 'noise',
  hz: pitch,
  duration,
  gain,
  attack: duration * 0.4,
  band: 0.8,
  ...more,
})
/** A clean note that is held a little. */
export const tone = (key, duration, gain, more) => ({
  hz: hz(key),
  duration,
  gain,
  attack: 0.01,
  ...more,
})
/** Metal: a note and the crooked notes above it. */
export const metal = (key, duration, gain, parts = [1, 2.76, 5.4]) =>
  parts.map((part, i) => ({
    hz: hz(key) * part,
    duration: duration / (1 + i * 0.7),
    gain: gain * [1, 0.42, 0.2, 0.12][i],
    attack: 0.003,
    fall: true,
  }))
/** A tuned bell or crystal, true to the scale. */
export const bell = (key, duration, gain) => metal(key, duration, gain, [1, 2, 3.01, 4.2])
export const row = (count, gap, make) =>
  Array.from({ length: count }, (_, i) =>
    [make(i)].flat().map((one) => ({ ...one, delay: (one.delay ?? 0) + i * gap })),
  ).flat()
export const tune = (steps, gap, duration, gain, more) =>
  steps.map((step, i) =>
    tone(keyOf(step), duration, gain, { wave: 'triangle', cutoff: 3600, delay: i * gap, ...more }),
  )
export const click = (pitch = 2400, gain = 0.03) => grit(pitch, 0.025, gain, { band: 2 })

export const squeak = (from, to, duration, gain, more) => ({
  wave: 'triangle',
  hz: from,
  to,
  duration,
  gain,
  attack: 0.012,
  cutoff: 5200,
  ...more,
})
// A slow hinge catches and lets go many times.
export const hinge = ({ r }, low, count, gain, body = 900) =>
  row(count, 0.045 + r() * 0.012, (i) => ({
    wave: 'sawtooth',
    hz: low * (1 + 0.05 * i + r() * 0.05),
    duration: 0.05,
    gain: gain * (0.6 + 0.4 * Math.sin((i / count) * Math.PI)),
    attack: 0.012,
    cutoff: body,
  }))
export const rattle = ({ r }, count, gap, pitch, gain) =>
  row(count, gap, () => [
    grit(pitch * (0.8 + r() * 0.5), 0.05, gain * (0.5 + r() * 0.5), { band: 5 }),
    hit(pitch * (0.55 + r() * 0.2), 0.05, gain * 0.35, { wave: 'triangle' }),
  ])
export const bubbles = ({ r }, count, gap, low, gain) =>
  row(count, gap, () => {
    const start = low * (0.8 + r() * 0.8)
    return { hz: start, to: start * 1.9, duration: 0.05 + r() * 0.04, gain: gain * (0.5 + r() / 2) }
  })
export const foot = (low, pitch, duration, gain, more) => (note) => {
  const side = 0.92 + 0.16 * note.r()
  const roll = duration * (0.86 + 0.26 * note.r())
  const pressure = 0.85 + 0.24 * note.r()
  return [
    hit(low * side, roll * 0.86, 0.044 * pressure, { to: low * 0.58 }),
    grit(pitch * (0.84 + 0.32 * note.r()), roll, gain * 1.94 * pressure, {
      band: 0.8,
      cutoff: pitch * 2.2,
      ...more,
    }),
    hit(low * 1.83, roll * 0.72, 0.018 * pressure, {
      wave: 'triangle',
      to: low * 1.15,
      delay: roll * (0.29 + 0.24 * note.r()),
    }),
  ]
}
