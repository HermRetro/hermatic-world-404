import { soil } from '../loads/ground.js'
import { tumble } from '../loads/tumble.js'

// What holds a loose square while it is not on its way.
const every = 12

// Its land keeps it where it is: on something that moves, or in the air on purpose.
const pinned = (it) =>
  (it.place && !it.trusts) || (it.free && !it.trusts && it.x === it.homeX && it.y === it.homeY)

/**
 * It stays on whatever carries it and comes down when that has gone. Says whether anything does. The ground
 * goes away so rarely that it is looked at only now and then.
 */
export function rest(it, w, dt) {
  if (it.depth > 0 || pinned(it)) return true
  if (it.under !== soil || w.ticks % every === it.beat) tumble(it, w, dt)
  return !!it.under
}
