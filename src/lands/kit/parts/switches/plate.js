import { ink, peach } from '../../../../art/brush.js'
import { size } from '../../tiles.js'
import { looks, bar, span, spring as settle } from '../movers/machinery.js'
import { toward } from '../../numbers.js'

const R = Math.round
const mint = '#86ffdc'

const plateKind = {
  layer: -1,
  start(it, w) {
    it.on = it.keep && !!w.on(it.land, it.sets)
    it.down = it.on ? 1 : 0
    it.load = it.hand = 0
    it.heavy = false
  },
  box: (it) => ({ left: it.x - it.w / 2, top: it.y, right: it.x + it.w / 2, bottom: it.y + 4 }),
  step(it, w, dt) {
    it.load = w.load(it)
    const heavy = it.load > it.most + 1e-6
    if (heavy && !it.heavy) w.call('creak', it.x, it.y, it, 110, { sound: 'needle' })
    it.heavy = heavy
    if (it.over) w.set(it.land, it.over, heavy)
    // Its hand swings a little before it stands.
    settle(it, 'hand', Math.min(it.load / it.scale, 1.15), dt, 160, 9)
    const on = (it.load >= it.weight - 1e-6 && !heavy) || (it.keep && it.on)
    if (on !== it.on) {
      it.on = on
      w.set(it.land, it.sets, on, it.keep)
      w.call(on ? 'thud' : 'creak', it.x, it.y, it, 110)
      if (on) w.puff({ x: it.x, y: it.y, wide: it.w / 2, count: 6, vy: -12, life: 0.4 })
    }
    // Too light a load only makes it dip.
    const goal = on ? 1 : Math.min(0.6, (it.load / it.weight) * 0.6)
    it.down = toward(it.down, goal, dt * (goal > it.down ? 9 : 5))
  },
  leave(it, w) {
    if (it.keep && it.on) return
    it.on = it.heavy = false
    w.set(it.land, it.sets, false, it.keep)
    if (it.over) w.set(it.land, it.over, false)
  },
  paint(it, b) {
    const { x, y, w, weight, style } = it
    const c = looks[style]
    const left = x - w / 2
    const top = y - 5 + R(it.down * 4)
    b.d(ink, left - 4, y - 2, w + 8, 5)
    b.d(looks.iron.base, left - 3, y - 1, w + 6, 2)
    b.d(looks.iron.light, left - 3, y - 1, w + 6, 1)
    b.d(ink, left, top - 1, w, y - top + 1)
    b.d(it.on ? '#3d9c8d' : c.mid, left + 1, top, w - 2, y - top - 1)
    b.d(it.on ? mint : c.rim, left + 1, top, w - 2, 1)
    // As many studs on its edge as it takes to press it.
    if (it.dial) return scale(it, b, left - 14, y)
    for (let n = 0; n < weight; n++) {
      const u = R(x + (n - (weight - 1) / 2) * 8)
      b.d(ink, u - 2, top + 1, 4, 3)
      b.d(n < it.load ? mint : c.light, u - 1, top + 1, 2, 2)
    }
    if (weight > 1) gauge(it, b, left - 10, y)
  },
}

// A dial on a post: the green part of its rim is what it wants, and a hand shows what lies there.
function scale({ weight, most, scale: full, hand, on }, b, x, y) {
  const turn = (part) => -2.3 + Math.min(1.15, Math.max(0, part)) * 4
  b.d(ink, x - 5, y - 3, 11, 4)
  b.d('#656985', x - 4, y - 2, 9, 1)
  b.d(ink, x - 2, y - 24, 5, 22)
  b.d('#928a9c', x - 1, y - 24, 1, 21)
  b.d('#454a68', x, y - 24, 2, 21)
  b.disk(ink, x, y - 33, 13)
  b.disk(looks.brass.mid, x, y - 33, 12)
  b.disk(looks.brass.light, x - 1, y - 34, 11)
  b.disk('#fff3bb', x, y - 33, 9)
  for (let n = 0; n <= 20; n++) {
    const load = (n / 20) * full
    const a = turn(n / 20)
    const wanted = load >= weight - full / 40 && load <= Math.min(most, full) + full / 40
    if (!wanted && n % 5) continue
    b.d(wanted ? '#3d9c8d' : '#9b4c40', x + 7 * Math.sin(a) - 1, y - 33 - 7 * Math.cos(a) - 1, 3, 3)
  }
  const a = turn(hand)
  bar(b, ink, x, y - 33, x + 7 * Math.sin(a), y - 33 - 7 * Math.cos(a), 2)
  b.d(on ? mint : ink, x - 1, y - 34, 3, 3)
}

// A small post beside it lights one bead for everything that already lies there.
function gauge({ weight, load, on }, b, x, y) {
  const tall = 11 + weight * 8
  b.d(ink, x - 4, y - 3, 9, 4)
  b.d('#656985', x - 3, y - 2, 7, 1)
  b.d(ink, x - 3, y - tall, 7, tall - 2)
  b.d('#454a68', x - 2, y - tall + 1, 5, tall - 4)
  b.d('#928a9c', x - 2, y - tall + 1, 1, tall - 5)
  b.d(peach, x - 2, y - tall + 1, 4, 1)
  for (let n = 0; n < weight; n++) {
    const v = y - 11 - n * 8
    const lit = on || n < load
    b.d(ink, x - 2, v - 1, 5, 6)
    b.d(lit ? '#3d9c8d' : '#2c2f4c', x - 1, v, 4, 4)
    b.d(lit ? mint : '#555073', x - 1, v, 3, 2)
    if (lit) b.d('#eafff6', x - 1, v, 1, 1)
  }
}

/**
 * A plate in the floor that keeps its signal on while enough rests on it. She weighs
 * 1 and whatever she carries weighs its own; a stone is 2. The studs on its edge and
 * the beads on the post beside it show how much it takes.
 *
 * - `sets` the signal
 * - `weight` how much it takes; also less than one, for what is lighter than she is
 * - `most` how much it bears: with more on it, it is off again
 * - `over` a signal that is on while there is too much on it
 * - `dial` a hand on a post shows the weight; by itself if there is a `most` or no whole `weight`
 * - `keep` stays down for good
 * - `wide` squares; set it on level, built ground
 * - `style` 'wood', 'iron', 'stone', 'brass'
 *
 * @param {any} options
 */
export function plate({
  sets,
  weight = 1,
  most = Infinity,
  dial = most < Infinity || weight % 1 > 0,
  keep = false,
  wide = 2,
  style = 'brass',
  ...more
}) {
  return {
    kind: plateKind,
    sets,
    weight,
    most,
    dial,
    // What the whole dial stands for.
    scale: Math.max(weight, most < Infinity ? most : 0) * 2,
    keep,
    style,
    h: 6,
    ...more,
    ...span(wide, more),
    w: wide * size - 4,
  }
}
