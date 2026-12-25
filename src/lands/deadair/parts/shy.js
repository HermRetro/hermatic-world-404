import { inSnow, plain } from './relic.js'
import { stands } from '../channels.js'

// Small ones who live where it is loud. Nobody sees them while somebody walks. When she has stood for a moment they
// come out, sit down at a distance and look at her; when she sits down too they come close. At her first step all of
// them are away again.
const R = Math.round
const hesitates = 1.1
const [amble, dash] = [34, 170]

/** The ground under a place, at most a small step higher or lower, or null where it ends. */
function footing(w, x, y) {
  const at = R(x)
  const solid = (v) => w.plane.filled(at, v, v + 1) || w.plane.boards(at, v)
  for (let off = 0; off <= 9; off++)
    for (const v of [y - off, y + off]) if (solid(v) && !w.plane.filled(at, v - 6, v - 1)) return v
  return null
}

function goes(one, w, goal, speed, dt) {
  const way = Math.sign(goal - one.x)
  const x = one.x + way * Math.min(Math.abs(goal - one.x), speed * dt)
  const y = footing(w, x, one.y)
  if (y === null) return false
  one.gait += Math.abs(x - one.x)
  one.moves = x !== one.x
  if (way) one.dir = way
  Object.assign(one, { x, y })
  return x !== goal
}

const kind = {
  layer: 2,
  start(it) {
    it.calm = 0
    it.all = Array.from({ length: it.count }, (_, n) => ({
      x: it.homeX + ((n * 37) % 23) - 11,
      y: R(it.homeY),
      home: it.homeX + ((n * 37) % 23) - 11,
      dir: n % 2 ? 1 : -1,
      gait: n * 5,
      out: false,
      moves: false,
    }))
  },
  hear(it, w, { name }) {
    if (['thud', 'crack', 'bell', 'pop', 'honk'].includes(name)) it.calm = -2
  },
  step(it, w, dt) {
    const h = w.hero
    const near = Math.abs(h.x - it.homeX) < it.keen && Math.abs(h.y - it.homeY) < 90
    it.plain = plain(it, w)
    it.calm = near && stands(it.land, w) ? it.calm + dt : Math.min(it.calm, 0) + (it.calm < 0 ? dt : 0)
    for (const [n, one] of it.all.entries()) {
      one.moves = false
      if (it.calm > hesitates + n * 0.45) {
        if (!one.out) it.says && w.noise(it.says, one.x, one.y, { soft: true })
        one.out = true
        const side = n % 2 ? 1 : -1
        const far = h.sit > 1.2 ? 15 + 9 * n : 46 + 17 * n
        const goal = Math.max(it.homeX - it.range, Math.min(it.homeX + it.range, h.x + side * far))
        if (Math.abs(goal - one.x) > 3) goes(one, w, goal, amble, dt)
        else one.dir = Math.sign(h.x - one.x) || 1
      } else if (one.out && !goes(one, w, one.home, dash, dt)) one.out = false
    }
  },
  paint(it, b, w, t) {
    const brushOf = it.plain ? b : inSnow(b.ctx)
    for (const [n, one] of it.all.entries()) {
      if (!one.out && !it.stays) continue
      const sided = (tone, x, y, wide = 1, tall = 1) =>
        brushOf.d(tone, one.dir > 0 ? R(one.x) + x : R(one.x) - x - wide, R(one.y) + y, wide, tall)
      const step = one.moves ? Math.floor(one.gait / 5) % 2 : 0
      const looks = !w.reduced && !one.moves && (t * 0.6 + n * 1.7) % 4 < 0.5
      it.draw(sided, { step, looks, n })
    }
  },
}

/**
 * `count` small ones that `draw(d, { step, looks, n })` paints, looking right with their feet at 0, 0. `range` is how
 * far from here they go, `keen` from how far they notice her, `says` what one hears of them, and with `stays` they are
 * to be seen at home as well.
 */
export const shy = ({ range = 150, keen = 230, count = 3, ...more }) => ({
  kind,
  w: 2 * range,
  h: 12,
  range,
  keen,
  count,
  free: true,
  ...more,
})
