import { ink } from '../../../art/brush.js'
import { emit } from '../../../lighting/lights.js'
import { size } from '../../kit/tiles.js'
import { tunes } from '../../kit/tunes.js'
import { beats } from './kitchen.js'

const R = Math.round
const wanted = Object.values(tunes.evergreen.notes)
// How far down each knot sits is when it sounds, how thick it is how low.
const deep = beats.map((at) => 8 + 11 * at)
const thick = wanted.map((note) => 7 - note)

const strands = [
  { x: -6, tone: ['#6d3945', '#a65d4a'], sway: 1.7, late: 0 },
  { x: 5, tone: ['#5a2f4c', '#8a4a45'], sway: 2.9, late: 0.1 },
  { x: -1, tone: ['#7b4442', '#d08a5c'], sway: 0.4, late: 0.2 },
]

const table = (it) => it.land.things.find((one) => one.name === 'kitchen')

function hum(it, w, n) {
  it.hummed[n] = w.time
  w.play(it, wanted[n], { name: 'root', sound: 'bell', up: it.h - deep[n], over: 0, aside: -16, soft: true }) // prettier-ignore
}

const kind = {
  layer: 1,
  start(it, w) {
    it.open = w.meets(it) ? 1 : 0
    it.hummed = [-9, -9, -9, -9, -9]
    it.shy = it.shake = 0
    it.first = 0
  },
  box: (it) =>
    it.open < 0.85
      ? { left: it.x - 6, right: it.x + 6, top: it.y - it.h, bottom: it.y - it.h * Math.max(0, it.open - 0.2) }
      : null, // prettier-ignore
  mark: (it) => (it.open < 0.85 ? 'left' : null),
  step(it, w, dt) {
    it.shake = Math.max(0, it.shake - dt)
    if (w.meets(it)) {
      if (it.open === 0) w.noise('creak', it.x, it.y - it.h / 2)
      const before = it.open
      it.open = Math.min(1, it.open + dt / 1.6)
      // Knot after knot comes undone.
      for (let n = 0; n < 5; n++)
        if (before < n / 6 && it.open >= n / 6)
          w.noise('pop', it.x, it.y - it.h + deep[n], { pitch: 0.6 + 0.15 * wanted[n] })
      return
    }
    it.open = 0
    // Whoever leans on it hears the first two of five.
    const h = w.hero
    const at = Math.abs(h.x - it.x) < 20 && h.y > it.y - it.h && h.y < it.y + 4
    if (at && !it.near && w.time > it.shy) {
      it.shy = w.time + 2.5
      it.shake = 0.3
      it.first = w.time + 0.366
      hum(it, w, 0)
    }
    it.near = at
    if (it.first && w.time > it.first) {
      it.first = 0
      hum(it, w, 1)
    }
    const told = table(it)?.told
    if (told && told !== it.told) {
      it.told = told
      if (told.right) it.hummed[told.n] = w.time
      else it.shake = 0.25
    }
  },
  paint(it, b, w) {
    if (it.open === 1) return paintLoose(it, b)
    const [x, top] = [R(it.x), R(it.y - it.h)]
    const jolt = it.shake > 0 && !w.reduced ? R(Math.sin(it.shake * 60) * 1.4) : 0
    b.d('#1a0f22', x - 8, top, 16, R(it.h * (1 - it.open)))
    for (const { x: u, tone, sway, late } of strands) {
      const long = R(it.h * (1 - Math.min(1, Math.max(0, it.open - late) / (1 - late))))
      for (let v = 0; v < long; v += 2) {
        const s = R(u + sway * Math.sin(v * 0.12 + u)) + jolt
        b.d(ink, x + s - 3, top + v, 7, 2)
        b.d(tone[0], x + s - 2, top + v, 5, 2)
        b.d(tone[1], x + s - 2, top + v, 2, 2)
      }
    }
    const right = table(it)?.right ?? []
    for (let n = 0; n < 5; n++) {
      if (it.open > n / 6 || !it.hummed) continue
      const [y, r] = [top + deep[n], thick[n]]
      const age = w.time - it.hummed[n]
      const lit = Math.max(right[n] ? 0.55 : 0, age < 0.7 ? 1 - age / 0.7 : 0)
      b.disk(ink, x + jolt, y, r + 2, r + 1)
      b.disk(lit > 0.3 ? '#e8a95e' : '#8a4a45', x + jolt, y, r, r - 1)
      b.disk(
        lit > 0.3 ? '#fff3bb' : '#d08a5c',
        x + jolt - 1,
        y - 1,
        Math.max(1, r - 3),
        Math.max(1, r - 4),
      )
      b.d(ink, x + jolt - r + 1, y + 1, 2 * r - 2, 1)
      if (lit > 0) emit(b.ctx, x, y, 12 + 5 * r, 0xffc27a, 0.8 * lit)
    }
  },
}

// What is left of it above, so that one still sees there was a gate.
function paintLoose(it, b) {
  const [x, top] = [R(it.x), R(it.y - it.h)]
  for (const [u, long] of [
    [-6, 9],
    [-1, 13],
    [5, 7],
  ]) {
    // prettier-ignore
    b.d(ink, x + u - 2, top, 5, long + 1)
    b.d('#7b4442', x + u - 1, top, 3, long)
    b.d('#d08a5c', x + u - 1, top, 1, long)
  }
}

/**
 * Three roots grown across a passage, held together by five knots. Read from above they are a tune: the thicker
 * the lower, the further apart the longer. A knot whose drop sounds right in the kitchen stays warm.
 */
export const knotgate = ({ when, tall = 5, ...more }) => ({
  kind,
  when,
  w: 16,
  h: tall * size,
  ...more,
})
