import { cream, ink, peach } from '../../../art/brush.js'
import { emit } from '../../../lighting/lights.js'
import { warm } from '@hermretro/hermatic-engine/rendering/batch'

// Somebody was nearly a baker. The next time she comes after they have got up for good, the bench has become a
// stall: a counter over the seat, a cloth over that, and a tin in which everything comes out with corners.
const R = Math.round
const bakes = 2.4
const [crust, crumb, dark] = ['#c9744c', '#efc49a', '#8a4a45']

/** A square loaf, `wide` pixels. */
const loaf = ({ d }, x, y, wide, high = wide - 2) => {
  d(ink, x - 1, y - high - 1, wide + 2, high + 1)
  d(crust, x, y - high, wide, high)
  d(crumb, x, y - high, wide, 2)
  d(cream, x + 1, y - high, 2, 1)
  d(dark, x + wide - 2, y - high + 2, 2, high - 2)
}

const visit = (w) => w.visits('unfinished')
const kind = {
  always: true,
  layer: 2,
  start(it) {
    it.at = -9
    it.here = false
  },
  step(it, w) {
    const { kept } = it.land
    const stays = w.on(it.land, 'stays')
    if (!stays) kept.stayed = 0
    else if (!kept.stayed) kept.stayed = Math.max(1, visit(w))
    it.here = stays && visit(w) > kept.stayed
    w.set(it.land, it.sets, it.here)
  },
  paint(it, b, w, t) {
    if (!it.here) return
    const { d } = b
    const [x, y] = [R(it.x), R(it.y)]
    // Two broom handles and a cloth that is one of the large sheets.
    for (const u of [-33, 31]) {
      d(ink, x + u - 1, y - 62, 4, 62)
      d('#9f514b', x + u, y - 62, 2, 62)
      d(peach, x + u, y - 62, 1, 62)
    }
    for (let u = -38; u < 38; u++) {
      const band = Math.floor((u + 38) / 9) % 2
      const sag = R(3 * Math.sin(((u + 38) / 76) * Math.PI))
      const hem = 13 + ((u + 38) % 9 < 1 || (u + 38) % 9 > 7 ? 0 : 2)
      d(ink, x + u, y - 67 + sag, 1, hem + 2)
      d(band ? '#dcd9cf' : '#2f649c', x + u, y - 66 + sag, 1, hem)
      d(band ? cream : '#5b92c4', x + u, y - 66 + sag, 1, 2)
    }
  },
  near(it, b, w) {
    if (!it.here) return
    const age = w.time - it.at
    if (age > bakes) return
    // It goes into her mouth, corner by corner.
    const h = w.hero
    const left = 8 - 2 * Math.floor(age / 0.6)
    if (left > 0) loaf(b, R(h.x + h.dir * 9) - 3, R(h.y) - 13, left, Math.min(6, left))
  },
}
/** Before whoever stands behind it. */
const behind = (it) => it.land.things.find((one) => one.name === it.of)
const counterKind = {
  layer: 3,
  reach: 8,
  // Beside the counter it is bread, and behind it the ring of whoever bakes.
  first: () => 70,
  prompt: (it, w) => (behind(it).here && w.time - behind(it).at > bakes ? 'Take' : null),
  wants: () => null,
  use(it, w) {
    behind(it).at = w.time
    w.noise('spoon', it.x, it.y - 20)
    return 'operate'
  },
  paint(it, b, w, t) {
    const stall = behind(it)
    if (!stall.here) return
    const { d } = b
    const [x, y] = [R(stall.x), R(stall.y)]
    d(ink, x - 30, y - 19, 60, 19)
    d('#6d3945', x - 29, y - 14, 58, 13)
    for (let u = -29; u < 29; u += 12) d('#9f514b', x + u, y - 14, 11, 12)
    d('#c57351', x - 29, y - 18, 58, 4)
    d(peach, x - 29, y - 18, 58, 1)
    for (const [u, wide] of [
      [-26, 11],
      [-13, 9],
      [16, 12],
    ])
      loaf(b, x + u, y - 19, wide)
    loaf(b, x - 21, y - 28, 9)
    // The one that is just coming out, and what rises from it.
    const age = w.time - stall.at
    if (age > 0.5) loaf(b, x + 2, y - 19 - (age < 0.8 && !w.reduced ? 3 : 0), 8, 6)
    for (let n = 0; n < 2; n++) {
      const u = w.reduced ? 0.4 : (t * 0.3 + n / 2) % 1
      d(cream, x + 5 + R(2 * Math.sin(u * 6 + n)), y - 27 - R(14 * u), 2, 1)
    }
    emit(b.ctx, x, y - 26, 44, warm, 0.5)
  },
}
/** `sets` the signal that is on while it is there. */
export const stall = (options) => ({ kind, w: 40, h: 30, ...options })
/** `of` the stall it belongs to. It stands where the bread comes out. */
export const counter = (options) => ({ kind: counterKind, w: 24, h: 20, ...options })
