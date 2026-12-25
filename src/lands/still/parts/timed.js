import { piece } from '../../kit/parts/pieces/index.js'
import { pieceKind } from '../../kit/parts/pieces/piece.js'
import { crumbs } from './crumbs.js'

// A part of the tower that is only there for a while of T: a floor until the mountain has gone through it, a
// wall until it gives way, a rafter from the moment it has sprung back.
const timedKind = {
  ...pieceKind,
  box: (it) => (it.away ? [] : pieceKind.box(it)),
  paint(it, b, w, t) {
    if (!it.away) pieceKind.paint(it, b, w, t)
    else if (it.until !== undefined && it.crumbs) crumbs(it, b, w)
  },
}

/**
 * A piece that exists from the time `from` on and before the time `until`. `parts/fall.js` puts it there and
 * takes it away, never where she or something of hers is. `unless` names a signal that does away with it for good.
 * Gone, it flies apart into `crumbs`, by T like everything else.
 *
 * @param {any} options
 */
export function timed({ from, until, unless, crumbs = true, ...more }) {
  const [it, ...crew] = piece(more)
  return [{ ...it, from, until, unless, crumbs, kind: timedKind }, ...crew]
}

/** Whether it is there at a time. */
export const there = (it, w, t) =>
  t >= (it.from ?? -Infinity) && t < (it.until ?? Infinity) && !(it.unless && w.on(it.land, it.unless))
