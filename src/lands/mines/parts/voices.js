// The three voices of the mine, and what a sound is to whoever listens for them.

/** Low, middle and high: which of the five heights each shows at, and how deep it sounds. */
export const voices = {
  low: { note: 0, pitch: 0.5 },
  middle: { note: 2, pitch: 1 },
  high: { note: 4, pitch: 2 },
}
/** How far they carry, by size: a great one, one as high as a table, and one like a cup. */
export const ranges = [480, 256, 160]

/** A bell has all three voices in it. Every stone answers it with its own. */
export const isBell = ({ name, voice }) => name === 'bell' && !voice
/** Whether a sound was more than her feet on the floor. */
export const isFoot = ({ name }) => name === 'step' || name === 'land'

const clear = '#ffcc87'
const shades = { low: '#b48be0', middle: '#7fdbe6', high: '#f3bcd6' }
/** The colour of a ring. Her feet, and what has no voice, keep the colours every land gives them. */
export const waveOf = ({ voice, name }) =>
  voice ? { color: shades[voice] } : name === 'bell' ? { color: clear } : null

/**
 * Sounds with one of the voices, from the middle of a thing. `after` is the call it answers.
 * @param {any} it
 * @param {any} w
 * @param {{ voice?: string, range?: number, after?: any, name?: string, up?: number, over?: number }} [how]
 */
export function sing(
  it,
  w,
  {
    voice = it.voice,
    range = 256,
    after = null,
    name = 'chime',
    up = it.h / 2,
    over = it.h / 2 + 30,
  } = {},
) {
  const { note, pitch } = voices[voice]
  return w.play(it, note, {
    name,
    sound: 'crystal',
    voice,
    pitch,
    range,
    after,
    up,
    over,
    color: shades[voice],
  })
}
