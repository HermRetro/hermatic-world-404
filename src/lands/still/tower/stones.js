import { broken } from './times.js'
import { lifted, peeps } from '../parts/mole.js'
import { stone } from '../parts/stone.js'

// The east wall of the workshop is nine stones, one on the other. When the workshop flies apart they go out
// over the valley, fast at first and then slower and slower, sink, and come down one after the other in the
// nine dents of the old road. The lowest one lands first.
const start = broken.workshop
// So long a stone only flies out, before it begins to sink. Otherwise the first would not clear the stump.
const level = 1.3
const ease = (u) => 1 - (1 - u) ** 5
const part = (t, from, to) => Math.max(0, Math.min(1, (t - from) / (to - from)))

/** How long the way of a stone takes, in seconds of T. */
export const lasts = (j) => 9.5 + 1.4 * j
/** Column and row of its upper left corner at a time. */
export function stoneAt(j, t) {
  const end = start + lasts(j)
  // The fifth is somebody's lid.
  const top = 44 - j
  const raised = j === 4 ? lifted(t) : 0
  return [
    47 + (6 + 4 * j) * ease(part(t, start, end)),
    top + (66 - top) * part(t, start + level, end) - raised,
  ]
}

export const stones = Array.from({ length: 9 }, (_, j) =>
  stone({
    id: 'stone-' + j,
    at: (t) => stoneAt(j, t),
    span: [start, j === 4 ? peeps.to : start + lasts(j)],
  }),
)
