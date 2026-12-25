import { frog } from '../../kit/parts/creatures/index.js'
import { leftOf } from '../../kit/tiles.js'

// A frog that has seen this before. It looks at whoever comes, and when she has followed a nice light into the
// water it looks away again, out of courtesy.
const frogs = frog().kind
const kind = {
  layer: 3,
  start(it) {
    it.dir = -1
    it.puffed = 0
    it.away = 0
  },
  step(it, w, dt) {
    const h = w.hero
    const [a, b] = [leftOf(it.land.col0 + it.to), leftOf(it.land.col0 + it.from + 1)]
    const wet = h.swimming || w.levelAt(h.x, h.y - 6) !== null
    if (wet && h.x > a && h.x < b) {
      if (!it.told) {
        w.call('croak', it.x, it.y, it, 90)
        it.puffed = 1
        it.away = 6
      }
      it.told = true
    } else if (!it.away) it.told = false
    it.away = Math.max(0, it.away - dt)
    it.puffed = Math.max(0, it.puffed - dt * 1.6)
    const look = Math.abs(h.x - it.x) > 9 ? Math.sign(h.x - it.x) : it.dir
    // A moment to take it in, and then it has seen nothing.
    it.dir = it.away > 0 && it.away < 4.8 ? -look : look
  },
  paint: (it, b, w, t) => sitting(it, b, w, t, it),
}

/**
 * A small frog of the kit's, sitting at `x, y`, for whoever needs one that never leaves.
 * @param {any} it @param {any} b @param {any} w @param {number} t @param {any} place
 */
export function sitting(it, b, w, t, { x, y, dir, puffed = 0, dye }) {
  const like = { ...it, x, y, dir, dye, puffed, size: 1, mood: 'sit', under: true, tongue: null }
  frogs.paint(
    Object.assign(like, { squash: 0, awe: 0, hushed: 0, dreams: false, away: false, clock: t }),
    b,
    w,
    t,
  )
}

/** `from` and `to` are the columns of the water it watches, from right to left. */
export const onlooker = (options) => ({ kind, w: 12, h: 7, ...options })
