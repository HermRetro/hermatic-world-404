// Ink stands in the lowest place in front, and white at the same place behind: one hollow, two sides. When she
// rests beside it and touches nothing, somebody wades through it over there. One sees the rings and hears the
// steps. Then prints come out on her side, one after the other, stop before her, turn round and go back.
import { across, down, fold, puddle } from '../../look/places.js'
import { everywhere } from '../everywhere.js'

const { left, right, row } = puddle
const middle = (across(left) + across(right + 1)) / 2
const half = (across(right + 1) - across(left)) / 2
const after = 6
const near = 200
/** From step to step, so far on the ground and so long in time. */
const [stride, beat] = [17, 0.46]
const dries = 11
const stops = 28
const mirror = (x) => 2 * fold - x

const kind = {
  always: true,
  layer: -6,
  start(it) {
    Object.assign(it, { walk: null, prints: [], rings: [], rest: 0 })
    it.land.state.waders = it
  },
  step(it, w, dt) {
    const h = w.hero
    it.rest = Math.max(0, it.rest - dt)
    while (it.prints[0]?.at < w.time - dries) it.prints.shift()
    while (it.rings[0]?.at < w.time - 1.6) it.rings.shift()
    if (!h) return
    const x = h.x < fold ? mirror(h.x) : h.x
    const { idle } = it.land.state
    if (!it.walk) {
      const beside = Math.abs(x - middle) < near && Math.abs(x - middle) > half + 20
      if (idle < after || it.rest || !beside || h.y < down(row - 4)) return
      const way = Math.sign(x - middle)
      it.walk = {
        way,
        x: middle - way * (half + 6),
        goal: x - way * stops,
        wait: 0,
        back: false,
        left: 0,
      }
    }
    walk(it, w, dt, idle, h.x < fold)
  },
  paint(it, b, w) {
    // Behind one sees it the other way round.
    for (const one of it.prints)
      for (const side of [1, -1]) {
        const x = side > 0 ? one.x : mirror(one.x)
        const y = side > 0 ? one.front : one.back
        const way = one.way * side
        // They dry from the heel on.
        const left = (dries - w.time + one.at) / dries
        const tone = side > 0 ? '#11172f' : '#e9e4d4'
        if (y === null) continue
        if (left > 0.4) b.d(tone, way > 0 ? x - 5 : x + 3, y, 3, 3)
        if (left > 0) b.d(tone, way > 0 ? x - 1 : x - 4, y, left > 0.2 ? 6 : 3, 3)
      }
    for (const { x, at } of it.rings) {
      const u = (w.time - at) / 1.6
      const wide = Math.round(4 + 20 * u)
      for (const side of [1, -1]) {
        const at = side > 0 ? x : mirror(x)
        const tone = side > 0 ? '#8f8c94' : '#a7a3a0'
        for (const end of [-1, 1]) b.d(tone, at + end * wide - 3, down(row) + 2, 6, 1)
      }
    }
  },
}

function walk(it, w, dt, idle, behind) {
  const { walk: one } = it
  // Whoever looks up at once hears it run.
  if (!one.back && idle < 0.2) one.back = true
  one.wait -= dt * (one.back && idle < 1 ? 1.6 : 1)
  if (one.wait > 0) return
  const way = one.back ? -one.way : one.way
  one.x += way * stride
  one.wait = beat
  const wet = Math.abs(one.x - middle) < half
  const x = behind ? mirror(one.x) : one.x
  if (wet) {
    it.rings.push({ x: Math.round(one.x), at: w.time })
    w.noise('plip', x, down(row), { volume: 0.5, pitch: 0.7 })
    one.left = 14
  } else if (one.left > 0) {
    one.left--
    const [front, back] = [one.x, mirror(one.x)].map((at) => floorUnder(w, at))
    it.prints.push({ x: Math.round(one.x), front, back, way, at: w.time })
    w.noise('footfall', x, down(row), { volume: 0.35, pitch: 1.2, size: 0.7 })
  }
  if (!one.back && (one.goal - one.x) * one.way < stride) {
    one.back = true
    one.wait = 2.2
  }
  if (one.back && (middle - one.way * (half + 20) - one.x) * one.way > 0)
    Object.assign(it, { walk: null, rest: 40 })
}

// How high the ground is there, looked for from above.
function floorUnder(w, x) {
  for (let y = down(row - 3); y < down(row + 2); y++) if (w.plane.filled(x, y, y + 1)) return y + 5
  return null
}

export const somebodyWades = { kind, ...everywhere, id: 'waders' }
