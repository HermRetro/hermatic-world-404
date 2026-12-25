import { corner } from '../lattice.js'
import { done } from '../../kit/parts/finds/done.js'

// Notices when she has come through somewhere for the first time, in at one side and out at the other. That
// is when a riddle about a wall is solved, and the place remembers it.
const size = 16

/** Which side of the gap she is on: -1 before it, 0 inside, 1 beyond it, null if she is elsewhere. */
function sideOf({ gap: [c0, r0, c1, r1], upright }, h) {
  const col = (h.x - corner[0]) / size
  const row = (h.y - 4 - corner[1]) / size
  if (upright) {
    if (col < c0 - 1 || col > c1 + 2) return null
    return row < r0 ? -1 : row > r1 + 3 ? 1 : 0
  }
  if (row < r0 - 3 || row > r1 + 2) return null
  return col < c0 ? -1 : col >= c1 + 1 ? 1 : 0
}

/** Forgets where she came from, for `start`. */
export function waitFor(it) {
  it.came = null
  it.inside = false
}

/** Call it in every step. Answers true once, when she has come through for the first time. */
export function watchGap(it, w) {
  if (w.kept(it) || w.rewinding) return false
  const side = sideOf(it, w.hero)
  if (side === 0) it.inside = true
  else if (it.inside && it.came && side === -it.came) return done(w, it)
  else {
    it.came = side
    it.inside = false
  }
  return false
}

/** Nothing to see, only somebody who notices that she has come through. */
export const passed = (options) => ({
  kind: { start: waitFor, step: watchGap },
  w: 32,
  h: 32,
  free: true,
  ...options,
})
