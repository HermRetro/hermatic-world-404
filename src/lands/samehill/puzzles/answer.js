import { ring } from '../../kit/parts/finds/rings.js'
import { answer } from '../fold.js'

// Every hill says in the same way that it has been answered: the lamp swells once and settles, a low bell
// rings, and the stone ahead shows the next number.

/** She has done what this hill wanted, at `it`. */
export function answered(land, w, it) {
  const { hill } = land.kept
  if (!hill || land.kept.answered) return false
  answer(land, w)
  land.state.swell = 1
  sign(w, it)
  return true
}

/** The quiet sign alone, for a hill that is answered by going on. */
export function sign(w, it) {
  const [x, y] = [it.x, it.y - (it.h ?? 34) / 2]
  ring(w, it.land ?? w.lands.get('samehill'), x, y, { to: 70, lasts: 1.6 })
  w.call('bell', x, y, null, 220, { note: 0 })
  w.noise('done-mend', x, y)
  w.event ??= 'mend'
}

/** Call it whenever she uses anything: in the first hill every act is the right one. */
export function touched(land, w, it) {
  if (land.kept.hill === 1 && land.state.inside) answered(land, w, it)
}
