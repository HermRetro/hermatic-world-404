import { speck } from '../../kit/paint/raster.js'
import { px, py } from '../look/places.js'
import { controls } from '../waters.js'
import { gesture, houseOf, levelOf, named } from './house.js'

// Small fish. They know before anybody else when a mark is about to move: in the second in which the wheel still
// turns, all of them put their heads where the water will go. In a dry room there are none; they went along.
const R = Math.round
const coats = [['#173a42', '#7fd0cf'], ['#1c3148', '#ed965b'], ['#173a42', '#cfeadb']] // prettier-ignore
const reach = 46

const kind = {
  layer: 0,
  always: false,
  start(it) {
    it.x = px((it.from + it.to + 1) / 2)
    it.y = py(it.floor)
    it.w = px(it.to + 1) - px(it.from)
    it.heed = 0
    it.each = Array.from({ length: it.count }, (_, n) => ({
      u: speck(n, it.from, 1),
      v: speck(n, it.from, 2),
      pace: 5 + 9 * speck(n, it.from, 3),
      off: 0,
      face: 1,
    }))
  },
  step(it, w, dt) {
    const { busy } = houseOf(it.land)
    const goes = busy && controls[busy.control][0] === it.of
    it.heed = Math.max(0, Math.min(1, it.heed + (goes ? dt / (gesture * 0.4) : -dt * 0.8)))
    it.mouth = goes ? named(it.land, 'pipe-' + busy.control).x : it.mouth
    const h = w.hero
    for (const [n, one] of it.each.entries()) {
      const [x, y] = spot(it, one, n, w)
      const near = h.swimming && Math.hypot(h.x - x, h.y - 14 - y) < reach
      const want = near ? Math.sign(x - h.x || 1) * 34 : 0
      one.off += (want - one.off) * Math.min(1, dt * (near ? 7 : 1.2))
    }
  },
  paint(it, { d }, w, t) {
    const top = levelOf(it.land, it.of)
    if (top > py(it.floor) - 14) return
    for (const [n, one] of it.each.entries()) {
      const [x, y, way] = spot(it, one, n, w)
      const face = it.heed > 0.25 + (n % 5) * 0.1 && it.mouth ? Math.sign(it.mouth - x) || 1 : way
      const [dark, light] = coats[n % 3]
      const beat = w.reduced ? 0 : R(t * (it.heed ? 9 : 4) + n) % 2
      const [a, b] = [R(x + one.off), R(y)]
      d(dark, a - 3, b - 1, 7, 4)
      d(light, a - 2, b, 5, 2)
      d(dark, a - face * 5 - (face < 0 ? 0 : 1), b - 1 + beat, 2, 3)
      d('#ffffff', a + face * 2, b)
    }
  },
}

/** Where one of them is and which way it swims: to and fro in its own part of the water, each at its own depth. */
function spot(it, one, n, w) {
  const time = w.reduced ? 0 : w.time
  const wide = it.w - 20
  const along = (one.u * 2 * wide + time * one.pace) % (2 * wide)
  const left = px(it.from) + 10
  const top = Math.max(levelOf(it.land, it.of), py(it.roof ?? 0)) + 12
  const deep = Math.max(0, py(it.floor) - 10 - top)
  const y = top + Math.min(deep, one.v * deep) + (w.reduced ? 0 : 3 * Math.sin(time * 0.9 + n))
  return along < wide ? [left + along, y, 1] : [left + 2 * wide - along, y, -1]
}

/** `of` a vessel, `from` and `to` its first and last column here, `floor` the row they never go below, `roof` above. */
export const shoal = ({ of, from, to, floor, count = 9, ...more }) => ({
  kind,
  of,
  from,
  to,
  floor,
  count,
  id: 'shoal-' + of + '-' + from,
  x: 0,
  y: 0,
  w: 16,
  h: 16,
  free: true,
  ...more,
})
