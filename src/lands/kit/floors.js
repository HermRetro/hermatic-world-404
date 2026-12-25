import { away } from './boxes.js'

/**
 * Ground that bends, breathes or swings: boughs, backs, strokes of ink. A kind offers it with
 * `floor(it, x, w)`, the height of its surface in one pixel column, or null where there is none.
 * Like boards it holds from one side only and is open from every other. `floorAt` says more about it:
 * `kind` for the sound of steps, `slip` in px/s for what slides on it, and `side: 'under'` for a floor that
 * holds whoever has been turned over.
 *
 * Yields every floor that has a height in this column, for whoever is on this page.
 */
export function* floorsAt(w, x, old = false, side = 'top') {
  for (const it of w.floors) {
    if ((it.kind.floorAt?.side ?? 'top') !== side || away(it, old)) continue
    if (Math.abs(x - it.x) > it.w / 2) continue
    const y = it.kind.floor(it, x, w)
    if (y !== null && y !== undefined) yield { thing: it, y: Math.round(y) }
  }
}
