import { ink } from '../../../../art/brush.js'
import { done } from '../../../kit/parts/finds/done.js'
import { rope } from '../../../kit/parts/movers/machinery.js'
import { toward } from '../../../kit/numbers.js'
import { size } from '../../../kit/tiles.js'
import { answered, wonder } from '../../talk.js'
import { cover } from './cloth.js'
import { paintSling, sling } from './sling.js'

// SHE. There is a flag for whoever comes to visit, and at every mast a plank on two ropes that waits up at the yard:
// a bosun's chair. Up there it hangs by one end and bears nobody. SHE UP lets it down to her, and once she stands
// on it, she is hauled up.
const R = Math.round
const pace = 60
const near = 9 * size

const beside = (it, h) => Math.abs(h.x - it.home) < near && Math.abs(h.y - it.homeY) < 4 * size
const aboard = (it, w) => w.hero.ground === it

function lift(it, w, order) {
  // Before she has answered it is an answer of a kind, and the keepers ask again.
  if (!order.except) wonder(it.land, w)
  if (it.slings) return beside(it, w.hero) && sling(it, w)
  it.wish = 1
  return true
}

const tie = (it, w, turned) => (turned || !!it.tether) && beside(it, w.hero)

const orders = {
  up: (it, w, order) => (order.turned ? ((it.wish = -1), !it.slings) : lift(it, w, order)),
  // She is here already.
  come: (it, w, { turned }) => !turned,
  hold: (it, w, { turned }) => tie(it, w, turned),
  where(it, w, { turned }) {
    if (!turned) return true
    it.hides = true
    if (beside(it, w.hero)) cover(it, w)
    return true
  },
}

// It comes down for her and waits, and goes up as soon as she stands on it. With nothing said it hangs at the yard.
function goalOf(it, on) {
  if (it.wish < 0) return it.homeY
  if (it.wish > 0) return on || (it.y <= it.high + 1 && it.slack < 4) ? it.high : it.homeY
  return on ? it.y : it.high
}

const chairKind = {
  always: true,
  layer: 1,
  start(it) {
    it.home = it.homeX
    it.high = it.land.top + it.up * size
    it.wish = it.slack = it.speed = 0
    it.hides = false
    it.rope = it.sling = null
    it.stowed = true
    if (!it.slings) it.y = it.high
  },
  obey(it, w, order) {
    if (order.act) return orders[order.act](it, w, order)
    // SHE, and nothing else: here she is.
    if (order.except || order.turned) return true
    if (done(w, it, { sets: 'answered', x: it.x, y: it.homeY - 60 })) answered(it.land)
    return true
  },
  told: (it, { act, turned }) => (act === 'hold' && turned ? 'lace' : null),
  unsaid(it) {
    it.wish = 0
    it.hides = false
    it.sling?.()
  },
  box: (it) =>
    it.slings || it.stowed
      ? null
      : { left: it.x - 12, right: it.x + 12, top: R(it.y) - 5, bottom: R(it.y), ledge: true },
  step(it, w, dt) {
    if (it.slings) return
    const on = aboard(it, w)
    it.slack = on ? 0 : it.slack + dt
    it.stowed = !it.wish && !on && it.y <= it.high + 1
    const goal = goalOf(it, on)
    const rest = goal - it.y
    it.speed = toward(it.speed, Math.sign(rest) * Math.min(pace, Math.abs(rest) * 3 + 4), dt * 160)
    if (Math.abs(rest) < 0.4) it.speed = 0
    const before = it.y
    if (!w.glide(it, it.x, Math.abs(rest) < 0.4 ? goal : it.y + it.speed * dt)) it.speed = 0
    if (R(before / 22) !== R(it.y / 22)) w.noise('ropes', it.x, it.y, { soft: true })
  },
  paint(it, b, w) {
    if (it.slings) return paintSling(it, b, w)
    const [x, y] = [R(it.x), R(it.y)]
    const top = R(it.high) - 46
    if (y - 40 > top) rope(b, x, top, y - 38)
    const ends = it.stowed ? [0] : [-10, 10]
    for (const u of ends) {
      b.line(ink, x, y - 39, x + u, y - 4, 3)
      b.line('#d48a59', x, y - 39, x + u, y - 4, 1)
    }
    // The block it runs through, on a line from the yard to the pole.
    b.d(ink, x - 5, top - 6, 11, 12)
    b.d('#6d3945', x - 4, top - 5, 9, 10)
    b.d('#ffcc87', x - 4, top - 5, 9, 1)
    b.disk('#6b7ba6', x, top, 2, 2)
    if (it.stowed) {
      b.d(ink, x - 3, y - 6, 7, 27)
      b.d('#9f514b', x - 2, y - 5, 5, 25)
      b.d('#ffcc87', x - 2, y - 5, 1, 25)
      return
    }
    b.d(ink, x - 13, y - 6, 27, 7)
    b.d('#9f514b', x - 12, y - 5, 25, 5)
    b.d('#ffcc87', x - 12, y - 5, 25, 1)
  },
}

/**
 * What happens to her at a mast. `up` is the row she is hauled to; with `slings` a rope round her waist does it
 * that comes down from there, and lifts her five squares. `tether` says that there is a rope for HOLD, see tether.js.
 */
export const chair = ({ mast, up, ...more }) => ({
  kind: chairKind,
  id: 'chair-' + mast,
  obeys: 'she',
  by: [mast],
  w: 24,
  h: 5,
  up,
  ...more,
})
