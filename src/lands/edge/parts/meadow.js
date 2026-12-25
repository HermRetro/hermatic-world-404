import { toward } from '../../kit/parts/machinery.js'
import { speck } from '../../kit/paint/raster.js'
import { ink } from '../../../art/brush.js'

// A patch of meadow that somebody has only drawn. One blade of it stands at the rim of the hole; once the
// square is back it spreads, stroke by stroke, and something with wings has been drawn there as well. It only
// ever sits down on ground that leaves.
const R = Math.round
const S = Math.sin
const [lead, pale] = ['#7c7290', '#b4c4ea']
const mends = 'home:unfinished-2'
const spread = 118
const count = 64

const meadow = {
  layer: -1,
  start: (it, w) => (it.grown = w.found.has(mends) ? 1 : 0),
  step: (it, w, dt) => (it.grown = toward(it.grown, w.found.has(mends) ? 1 : 0, dt / 5)),
  paint(it, { d, line }, w, t) {
    const far = 10 + it.grown * spread
    for (let n = 0; n < count; n++) {
      const u = (speck(n, 1, 55) - 0.5) * 2 * spread
      if (n ? Math.abs(u) > far || !it.grown : false) continue
      const x = R(it.x + (n ? u : -11))
      let y = R(it.y)
      for (let v = 0; v < 24 && !w.plane.filled(x, y, y + 1); v++) y++
      const high = 5 + R(9 * speck(n, 2, 55))
      const sway = w.reduced ? 1 : R(1.4 * S(t * 1.3 + x * 0.05))
      line(n % 4 ? lead : pale, x, y, x + sway, y - high)
      if (n % 6 !== 5) continue
      // A flower as a child draws it: a ring and a dot.
      d(lead, x + sway - 2, y - high - 4, 4, 1)
      d(lead, x + sway - 2, y - high - 1, 4, 1)
      d(lead, x + sway - 3, y - high - 3, 1, 2)
      d(lead, x + sway + 2, y - high - 3, 1, 2)
      d('#ffcc87', x + sway - 1, y - high - 3, 2, 2)
    }
  },
}
/** Around the hole at its place. */
export const pencilMeadow = () => ({ kind: meadow, era: 'now', w: 240, h: 24 })

// Where it likes to sit, in squares: the floor nobody has drawn a line round, the doormat, and that one again.
const seats = [
  [22, 34],
  [48, 34],
  [21, 34],
]
const rests = 9
const flies = 7
const wing = (b, x, y, u, dir) => {
  const wide = 1 + R(5 * Math.abs(u))
  for (const side of [-1, 1]) {
    const e = x + side * wide
    b.line(ink, x, y, e, y - 5)
    b.line(ink, e, y - 5, e, y - 1)
    b.line(ink, e, y - 1, x, y)
    if (wide > 3) b.d(pale, x + side * (wide - 2), y - 3, 1, 2)
  }
  b.d(ink, x, y - 2, 1, 5)
  b.d(ink, x + dir, y - 4)
}
const butterfly = {
  always: true,
  layer: 3,
  start: (it) => Object.assign(it, { leg: -1, u: 1, sat: 0, from: [it.x, it.y - 20], dir: 1, flits: 0 }),
  step(it, w, dt) {
    if (!w.meets(it)) return
    it.flits += dt
    if (it.u < 1) {
      const goal = seatOf(it)
      it.u = Math.min(1, it.u + dt / flies)
      const u = it.u * it.u * (3 - 2 * it.u)
      const x = it.from[0] + (goal[0] - it.from[0]) * u
      if (Math.abs(x - it.x) > 0.02) it.dir = Math.sign(x - it.x)
      it.x = x
      it.y =
        it.from[1] +
        (goal[1] - it.from[1]) * u -
        34 * S(u * Math.PI) -
        5 * S(it.flits * 5) * S(u * Math.PI)
      return
    }
    it.sat += dt
    const h = w.hero
    // Whoever comes too near drives it on, and then it is in no hurry at all.
    if (it.sat < rests && Math.hypot(h.x - it.x, h.y - it.y) > 30) return
    it.sat = it.u = 0
    it.from = [it.x, it.y]
    it.leg = (it.leg + 1) % seats.length
  },
  paint(it, b, w) {
    if (!w.meets(it)) return
    const beat = it.u < 1 ? (w.reduced ? 0.8 : S(it.flits * 15)) : 0.3 + 0.3 * S(it.flits * 1.6)
    wing(b, R(it.x), R(it.y) - 2, beat, it.dir)
  },
}
const seatOf = (it) => {
  const [col, row] = seats[it.leg]
  return [it.land.left + col * 16 + 4, it.land.top + row * 16]
}
export const drawnButterfly = () => ({
  kind: butterfly,
  id: 'drawn-butterfly',
  era: 'now',
  free: true,
  when: mends,
  w: 12,
  h: 10,
})
