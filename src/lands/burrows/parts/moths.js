import { ink } from '../../../art/brush.js'
import { speck } from '../../kit/paint/raster.js'
import { done } from '../../kit/parts/finds/done.js'

// They sleep flat on a wall until somebody comes by with a light. From then on they want the brightest one near.
const many = 30
const [asleep, awake] = [100, 230]
// Fen's lamp is worth a longer way, but not every way: from their wall they do not see it.
const wall = { x: 24, y: 28 }
const shine = 210
const glass = { x: 11, y: 18 }
const lampAt = (lamp) => [lamp.x, lamp.y - 55]

/** The light they would go to from where they are. */
function wish(it, w) {
  const lamp = it.land.things.find((one) => one.name === 'lamp')
  const sight = it.goal ? awake : asleep
  // A cold glint can lead them away too, but loses to the steady flame sooner.
  const lights = w.gear.lights().filter(one=>one.hot)
  lights.push(...w.gear.tools.pocket.lights())
  for (const one of w.awake)
    if (one.what === 'lantern' && one.lit) lights.push({ x: one.x, y: one.y - 6, radius: 92 })
  let best = null
  let most = 0
  for (const { x, y, radius } of lights) {
    const far = Math.hypot(x - it.x, y - it.y)
    const pull = far > sight ? 0 : radius * (1.2 - far / awake)
    if (pull > most) [most, best] = [pull, { x, y: y - 6, lamp: null }]
  }
  if (!lamp || !it.goal) return best
  const [x, y] = lampAt(lamp)
  const far = Math.hypot(x - it.x, y - it.y)
  if (far < awake && shine * (1.2 - far / awake) > most) return { x, y, lamp }
  return best
}

const coats = [
  ['#7d6472', '#d9c6b8', '#a98f94'],
  ['#8d5a4c', '#e8b98a', '#c57351'],
  ['#6a5670', '#b9a8b4', '#8c7480'],
  ['#7d6472', '#fff3d6', '#c9b3a6'],
]

/** One moth, seen from above: two wings that hang down like a cloak, with a pale spot on each. */
function moth(b, x, y, coat, shut) {
  const [low, light, mid] = coat
  if (shut) {
    b.d(ink, x - 1, y - 3, 3, 7)
    b.d(light, x, y - 3, 1, 5)
    return
  }
  // From the shoulders down: how wide the cloak is, and its tone.
  for (const [v, half] of [1, 3, 4, 5, 5, 4].entries()) {
    b.d(ink, x - half - 1, y - 3 + v, 2 * half + 3, 1)
    b.d(v < 2 ? light : v < 4 ? mid : low, x - half, y - 3 + v, 2 * half + 1, 1)
  }
  b.d(ink, x - 3, y + 3, 7, 1)
  b.d(ink, x, y + 1, 1, 3)
  b.d(light, x - 3, y, 2, 1)
  b.d(light, x + 2, y, 2, 1)
  b.d(ink, x, y - 4, 1, 3)
  b.d(mid, x - 2, y - 5, 1, 2)
  b.d(mid, x + 2, y - 5, 1, 2)
}

const kind = {
  layer: 4,
  start(it, w) {
    it.goal = null
    it.open = 0
    it.rested = 0
    if (w.kept(it)) {
      const lamp = it.land.things.find((one) => one.name === 'lamp')
      it.settled = lamp ?? null
      if (lamp) [it.x, it.y] = [lamp.homeX, lamp.homeY - 55]
      it.rested = 1
    } else it.settled = null
  },
  step(it, w, dt) {
    if (it.settled) {
      const [x, y] = lampAt(it.settled)
      it.x = x
      it.y = y
      it.open = Math.max(0, it.open - dt * 0.9)
      it.rested = Math.min(1, it.rested + dt * 0.8)
      it.settled.rug = it.rested
      // Only when the first cap dares to come out is it over.
      if (it.rested === 1 && !w.kept(it) && it.land.things.some((one) => one.shy && one.open > 0.9))
        done(w, it)
      return
    }
    if (w.ticks % 8 === 0) {
      const next = wish(it, w)
      if (next && !it.goal) {
        w.noise('flaps', it.x, it.y, { pitch: 1.6, soft: true })
        w.puff({
          x: it.x,
          y: it.y,
          spread: 40,
          wide: 14,
          count: 9,
          gravity: 10,
          life: 1.2,
          colors: ['#c5b6b1', '#a97a78'],
        })
      }
      it.goal = next
    }
    const [x, y] = it.goal ? [it.goal.x, it.goal.y] : [it.homeX, it.homeY]
    const [dx, dy] = [x - it.x, y - it.y]
    const far = Math.hypot(dx, dy)
    const step = Math.min(far, Math.min(it.goal ? 128 : 70, 16 + far * 2.4) * dt)
    if (far > 0.5) {
      it.x += (dx / far) * step
      it.y += (dy / far) * step
    }
    if (it.goal?.lamp && far < 8) it.settled = it.goal.lamp
    const spread = it.goal || far > 6 ? 1 : 0
    it.open += Math.max(-dt * 0.9, Math.min(dt * 1.8, spread - it.open))
  },
  paint(it, b, w, t) {
    const pace = w.reduced ? 0.4 : 1.9
    const flat = it.settled ? glass : wall
    for (let n = 0; n < many; n++) {
      const [a, r, s] = [speck(n, 1, 3), speck(n, 2, 3), speck(n, 3, 3)]
      // Flat they lie like shingles, each half over the next.
      const row = Math.floor(n / 5)
      const u = ((n % 5) / 4 - 0.5 + (row % 2 ? 0.12 : -0.12)) * 1.9 * flat.x + (a - 0.5) * 5
      const v = (row / 5 - 0.5) * flat.y + (r - 0.5) * 4
      const turn = t * pace * (0.8 + s * 0.7) + a * 6.3
      const wide = 8 + r * 24
      const x = Math.round(it.x + u * (1 - it.open) + Math.cos(turn) * wide * it.open)
      const y = Math.round(
        it.y + v * (1 - it.open) + Math.sin(turn * 1.3 + s * 5) * wide * 0.7 * it.open,
      )
      const shut = it.open > 0.3 && !w.reduced && Math.floor(t * 6 + n) % 2
      moth(b, x, y, coats[n % coats.length], shut)
    }
  },
}

/**
 * Moths that lie on a wall like shingles and follow a light she carries past them. Near a lamp that is brighter
 * than hers they change their minds, cover it like a rug and stay there. `sets` is on from the moment something
 * comes out in the dark that makes.
 */
export const rug = (more) => ({ kind, id: 'moths', free: true, w: 40, h: 30, ...more })
