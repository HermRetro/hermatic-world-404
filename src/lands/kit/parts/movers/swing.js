import { ink, peach } from '../../../../art/brush.js'
import { wayOf } from '../../keys.js'
import { size } from '../../tiles.js'
import { shiftX, shiftY } from '../../body.js'
import { looks, bar } from './machinery.js'
import { heldBy } from './shared.js'
import { prompts } from '../../../words.js'

const C = Math.cos
const S = Math.sin

const reach = 36
const pullDown = 760
// So far the rope goes on below its knot, to her hands.
const tail = 24

function swinging(it, w, h, input, dt) {
  const side = wayOf(input)
  if (side) h.dir = side
  if (input.jump || input.drop) {
    h.hold = null
    h.grip = 0.45
    it.rider = false
    const along = it.v * it.long
    h.vx = input.jump ? along * C(it.a) * 1.15 : 0
    h.vy = input.jump ? Math.min(-150, -Math.abs(along * S(it.a)) * 0.9 - 265) : 0
    h.flung = h.aloft = input.jump
    w.noise('whoosh', h.x, h.y)
    return
  }
  // Leaning with the swing drives it, against it brakes.
  it.v += side * 2.3 * dt
  turn(it, dt, 0.22)
  const [x, y] = knotAt(it)
  const free = shiftX(w, h, x - h.x)
  const support = shiftY(w, h, y + reach - h.y)
  if (!free || Math.abs(h.y - y - reach) > 3) {
    it.v *= -0.35
    it.a = Math.asin(Math.max(-0.95, Math.min(0.95, (h.x - it.homeX) / it.long)))
  }
  if (support) {
    h.hold = null
    h.ground = support
    h.vx = h.vy = 0
    h.grip = 0.3
    it.rider = false
  }
}

function turn(it, dt, drag) {
  it.v += (-(pullDown / it.long) * S(it.a) - it.v * drag) * dt
  it.a += it.v * dt
  if (Math.abs(it.a) > 1.2) {
    it.a = Math.sign(it.a) * 1.2
    it.v *= 0.2
  }
}
// Built into something that moves, its roof moves too.
const roofOf = (it) => it.homeY - it.rise
const knotAt = (it) => [it.homeX + it.long * S(it.a), roofOf(it) + it.long * C(it.a)]

const swingKind = {
  layer: 1,
  reach: 16,
  both: true,
  prompt: (it) => (it.rider ? null : prompts.hold),
  start(it, w) {
    it.rise = it.homeY - heldBy(it, w)
    it.a = it.v = 0
    it.rider = false
    ;[it.x, it.y] = knotAt(it)
  },
  use(it, w, h) {
    take(it, w, h)
    return 'operate'
  },
  touch(it, w, h) {
    if (!h.ground && !h.swimming && !(h.grip > 0) && !w.carried) take(it, w, h)
  },
  step(it, w, dt) {
    const h = w.hero
    // Wound back or carried off, she is no longer on it.
    if (it.rider && h.hold !== it.hold) it.rider = false
    if (!it.rider) {
      if (Math.abs(h.x - it.x) < 14 && h.y > it.y - 20 && h.y - 36 < it.y)
        it.v += (h.vx / it.long) * dt * 3
      turn(it, dt, 0.5)
    }
    ;[it.x, it.y] = knotAt(it)
    if (it.rider && Math.sign(it.v) !== it.way) {
      it.way = Math.sign(it.v)
      w.noise('creak', it.homeX, roofOf(it), { soft: true })
    }
  },
  paint(it, b) {
    const { homeX, long, a, style } = it
    const roof = roofOf(it)
    const c = looks[style]
    b.d(ink, homeX - 8, roof - 4, 17, 10)
    b.d(looks.iron.base, homeX - 7, roof - 3, 15, 8)
    b.d(looks.iron.light, homeX - 7, roof - 3, 12, 2)
    b.d(looks.iron.rim, homeX - 7, roof - 3, 14, 1)
    // The rope lags a little behind, so it bows.
    const bow = Math.max(-7, Math.min(7, -it.v * 3.4))
    const parts = 7
    let [px, py] = [homeX, roof + 4]
    for (let n = 1; n <= parts; n++) {
      const k = n / parts
      const [x, y] = [homeX + long * k * S(a) + bow * S(k * Math.PI), roof + long * k * C(a)]
      bar(b, '#452b3e', px - 1, py, x - 1, y, 4)
      bar(b, style === 'iron' ? '#928a9c' : c.light, px, py, x, y, 2)
      if (n % 2) b.d(peach, x - 1, y - 2, 4, 1)
      ;[px, py] = [x, y]
    }
    bar(b, '#452b3e', px - 1, py, px - 1, py + tail, 4)
    bar(b, style === 'iron' ? '#928a9c' : c.light, px, py, px, py + tail, 2)
    for (const u of [-3, 0, 3]) b.d(u ? c.mid : c.light, px + u, py + tail, 2, 4 + (u ? 0 : 2))
    b.disk(ink, px, py, 6)
    b.disk(c.mid, px, py, 5)
    b.disk(c.light, px - 1, py - 1, 3)
    b.d(c.rim, px - 3, py - 4, 5, 1)
    bar(b, ink, px - 3, py + 3, px + 2, py - 3)
  },
}

function take(it, w, h) {
  it.rider = true
  it.way = 0
  // She brings her own speed with her.
  it.v = Math.max(-3.4, Math.min(3.4, it.v * 0.4 + (h.vx * C(it.a)) / it.long))
  h.ground = null
  h.low = h.flung = h.aloft = false
  h.vx = h.vy = h.buffer = 0
  it.hold = h.hold = {
    kind: 'swing',
    stance: 'swing',
    step: (her, input, dt) => swinging(it, w, her, input, dt),
  }
  w.noise('rope', it.x, it.y)
}

/**
 * A rope with a knot she catches in a jump or with E. Left and right drive the swing,
 * Jump leaps off with all its speed, Down lets go. Its letter is the square under the roof.
 *
 * - `long` squares from the roof to the knot; leave three below it for her
 * - `style` 'wood', 'iron', 'stone', 'brass'; hemp or chain
 *
 * For a floor to stand on see `bob`.
 *
 * @param {any} [options]
 */
export function swing({ long = 5, style = 'wood', ...more } = {}) {
  if (more.wide || more.map)
    throw Error('A swing is a rope. A floor to stand on is a bob: bob({ wide })')
  return { kind: swingKind, long: long * size, style, w: 14, h: 14, hang: true, ...more }
}
