import { deliver } from '../../kit/parts/squares/company.js'
import { cells } from '../picture.js'

// What happens while she looks at the picture in the cabin. How that looks stands in `cabin.js`.
const homes = ({ found }) => cells.flatMap((art, i) => (found.has('home:' + art) ? [i] : []))

// A part that is new is painted while she looks: so long for one, and so much later the next.
const strokes = 0.9
const beat = 0.35

/**
 * She steps up to one of the two. A corner of the frame she has with her goes where it belongs.
 */
export function lookAt(g) {
  const { scope } = g.room
  const w = g.wild
  if (!w || scope.look !== 'picture') return
  scope.mended = deliver(w, 'blank-2')
  const hung = w.keptOf('road').hung
  scope.fresh = homes(w).filter((i) => !hung.includes(i))
  scope.t = w.reduced ? Infinity : 0
  hung.push(...scope.fresh)
}

/** One step of looking. Says so when another part of the picture is done. */
export function looking(g, dt) {
  const { scope } = g.room
  if (!scope.fresh) return
  const before = doneOf(scope)
  scope.t += dt
  if (doneOf(scope) > before) return 'gather'
}
const doneOf = ({ fresh, t }) => fresh.filter((_, i) => t >= i * beat + strokes).length
/** How far the part that is the `i`th of the new ones is painted after `t` seconds. */
export const share = (t, i) => Math.max(0, Math.min(1, (t - i * beat) / strokes))
