import { size } from '../../kit/tiles.js'
import { sling } from '../../kit/paint/fittings.js'
import { ink } from '../../../art/brush.js'

const endOf = (it) => it.homeY - (it.down ? 0 : it.short * size)

/** She has hold of it, or of the rope of the marsh above, and has come down as far as this one. */
const hangsOn = (it, h) =>
  h.hold?.kind === 'rope' && Math.abs(h.x - it.x) < 8 && h.y > it.homeY - it.h && h.y < it.end + 40

/** She falls past it, and drags the rest along. */
const dragsIt = (it, h) => Math.abs(h.x - it.x) < 40 && h.y > it.homeY - it.h && h.y < it.end

const kind = {
  always: true,
  layer: -1,
  start(it, w) {
    it.down = w.on(it.land, it.sets)
    it.end = endOf(it)
  },
  rope: (it) => [it.x, it.homeY - it.h, Math.round(it.end)],
  step(it, w, dt) {
    if (!it.down && (hangsOn(it, w.hero) || (it.shaft && dragsIt(it, w.hero))))
      w.set(it.land, it.sets, true, true)
    if (w.on(it.land, it.sets) && !it.down) {
      it.down = true
      w.noise('rope', it.x, it.end)
    }
    it.end = Math.min(endOf(it), it.end + 260 * dt)
  },
  paint(it, b) {
    const top = it.homeY - it.h
    const end = Math.round(it.end)
    for (let y = top; y < end; y += size) sling(b, it.x, y, Math.min(end, y + size))
    b.d(ink, it.x - 3, end - 5, 7, 6)
    b.d('#d08a5c', it.x - 2, end - 4, 5, 4)
    if (!it.down) {
      // The rest of it is still rolled up.
      for (const [u, v] of [
        [-5, 9],
        [2, 12],
        [-2, 16],
      ]) {
        // prettier-ignore
        b.disk(ink, it.x + u + 1, end - v, 5)
        b.disk('#a65d4a', it.x + u + 1, end - v, 4)
        b.disk(ink, it.x + u + 1, end - v, 1)
      }
    }
  },
}

/**
 * A rope whose lower part is still rolled up. The first time she comes down on it, or once somebody sets its
 * signal, the rest falls for good. Its square is where it will end, over the floor.
 * @param {{ long: number, short: number, sets: string, shaft?: boolean, [more: string]: any }} options squares: all of it,
 * and what is missing at first; `shaft`: beside it there is only the way down, and whoever falls there takes it along
 */
export const letdown = ({ long, short, sets, ...more }) => ({
  kind,
  short,
  sets,
  w: 6,
  h: long * size,
  ...more,
})
