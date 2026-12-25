import { breathOf } from './breath.js'
import { toward } from '../../kit/behind/marks.js'

// Between the wet stones of the kitchen somebody lives who has never been asked in. What is to be seen of them are
// their eyes: after her, wherever she goes, and while she sits all of them on one thing.
const R = Math.round
const S = Math.sin
const loud = new Set(['thud', 'bell', 'crack', 'roar', 'splash', 'sneeze'])

const kind = {
  layer: -6,
  start(it) {
    it.lids = it.pairs.map(() => 0)
    it.shy = 0
  },
  hear(it, w, { name }) {
    if (loud.has(name)) it.shy = 6
  },
  step(it, w, dt) {
    it.shy = Math.max(0, it.shy - dt)
    const h = w.hero
    for (const [n, [u, v]] of it.pairs.entries()) {
      const far = Math.hypot(h.x - it.x - u, h.y - it.y - v)
      // Close to them there is only a crack in the wall.
      const open = !it.shy && far < 330 && far > 62
      it.lids[n] = w.reduced ? Number(open) : toward(it.lids[n], open ? 1 : 0, dt * (open ? 0.7 + n * 0.12 : 5))
    }
    it.at = w.quiet >= 1 ? it.looksAt : { x: h.x, y: h.y - 16 }
  },
  paint(it, { d }, w, t) {
    // They squint a little while he draws in the air.
    const draught = breathOf(w)?.way === 1 && !w.reduced ? 1 : 0
    for (const [n, [u, v, wide]] of it.pairs.entries()) {
      const [x, y] = [R(it.x + u), R(it.y + v)]
      for (let k = -wide; k < wide; k++) {
        const high = R(5 * Math.sqrt(1 - (k / wide) ** 2) + S(k * 0.9 + n))
        d('#171024', x + k, y - high, 1, 2 * high + 1)
        if (k % 3 === 0) d('#51405a', x + k, y + high, 1, 1)
      }
      const lid = it.lids[n]
      if (lid < 0.15) continue
      const beat = (t + n * 1.7) % (5 + n)
      const tall = !w.reduced && beat < 0.16 ? 1 : Math.max(1, R(lid * 4) - draught)
      const look = it.at ? Math.max(-1, Math.min(1, R((it.at.x - x) / 50))) : 0
      const low = it.at ? Math.max(0, Math.min(1, R((it.at.y - y) / 60))) : 0
      for (const side of [-4, 3]) {
        d('#e3c98a', x + side - 1, y - (tall >> 1), 3, tall)
        if (tall > 2) d('#171024', x + side + look, y - 1 + low, 1, 2)
      }
    }
  },
} // prettier-ignore

/**
 * Pairs of eyes in cracks of the wall, `[dx, dy, half as wide]` from its square. `looksAt` is a place in the world.
 * @param {{ pairs: number[][], looksAt: { x: number, y: number }, [more: string]: any }} options
 */
export const onlookers = (options) => ({ kind, w: 20, h: 10, keen: 400, free: true, ...options })
