import { at } from '../../kit/place.js'
import { hole } from '../../kit/parts/squares/hole.js'
import { square } from '../../kit/parts/squares/square.js'
import { arch, trace } from '../parts/arch.js'

// The stone lies as near to its place as it can get: right over it, on the wrong side of the ground. There it
// trembles. It has to be carried through the pond, which turns it over.
const land = { at: [1200, 2564] }
export const opened = { at: [36, 9], map: ['...', '...', '...'] }

const [stays, strolls] = [9, 6]
// Most of the time it is where it would go down if it could, and shakes. Now and then it runs to look elsewhere.
function restless(w, it) {
  const home = (w.time + 4) % (stays + strolls) < stays
  it.roam = home ? 1 : 100
  if (!home || it.mode !== 'wait' || Math.abs(it.x - it.homeX) > 1) return [it.x, it.y]
  it.wait = Math.max(it.wait, 0.3)
  if (Math.floor(w.time * 1.4) % 3 === 2) return [it.homeX, it.y]
  if (w.ticks % 40 === 0) {
    w.noise('knock', it.x, it.y, { volume: 0.25, pitch: 1.6 })
    if (!w.reduced) w.puff({ x: it.x, y: it.y - 1, vy: -12, spread: 26, wide: 9, count: 2, life: 0.4 })
  }
  return [it.homeX + (w.reduced ? 0 : Math.floor(w.time * 12) % 2), it.y]
}

export const keystone = [
  at(40, 4, square({ art: 'underside-1', place: restless, touchedBy: { lens: trace } })),
  at(39, 10, hole({ art: 'underside-1', turned: true })),
  arch({ land, col: 36, row: 9, waits: 'home:underside-1', ground: opened }),
]
