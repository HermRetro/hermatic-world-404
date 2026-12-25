import { hz, pitch } from './score.js'

// The big square supplies the last note that the little one left hanging.
// One line per gesture, written as [step, seconds from the start].
const pieces = {
  found: [
    [3, 0.02],
    [2, 0.16],
    [1, 0.39],
  ],
  following: [
    [0, 0.09],
    [3, 0.33],
  ],
  square: [
    [1, 0.23],
    [3, 0.42],
  ],
  'great-home': [
    [-5, 0.12],
    [3, 0.36],
    [2, 0.62],
    [1, 0.82],
    [0, 1.21],
  ],
  mend: [
    [-2, 0.04],
    [-1, 0.19],
    [0, 0.43],
  ],
  secret: [
    [-1, 0],
    [2, 0.25],
    [5, 0.6],
  ],
  rewind: [
    [-1, 0],
    [0, 0.15],
    [1, 0.26],
    [2, 0.34],
    [3, 0.4],
  ],
  camp: [
    [-2, 0],
    [-3, 0.29],
    [-4, 0.51],
    [-5, 0.94],
  ],
  making: [
    [-5, 0],
    [-2, 0.29],
    [0, 0.62],
    [3, 0.93],
    [2, 1.29],
  ],
}

export function turn(name) {
  if (!Object.hasOwn(pieces, name)) return []
  return pieces[name].map(([step, delay], i, all) => {
    const last = i === all.length - 1
    const soft = name === 'making' || name === 'camp' || name === 'following'
    return {
      wave: last ? 'sine' : 'triangle',
      hz: hz(pitch(step)),
      delay,
      gain: (soft ? 0.031 : 0.041) * (1 - i * 0.08),
      attack: soft ? 0.16 : name === 'rewind' ? 0.09 : 0.014,
      cutoff: soft ? 850 : 1600,
      duration: name === 'rewind' ? 0.19 : (last ? 1.45 : 0.55) * (soft ? 1.6 : 1),
      pan: i % 2 ? -0.14 : 0.12,
    }
  })
}
