import { ink, cream } from '../../../../art/brush.js'
import { size } from '../../tiles.js'
import { fits } from '../../body.js'
import { looks, slide, reseat, dust } from '../machinery.js'

const R = Math.round

const step = 4
const rise = 16

const armOf = (it, other) => Math.max(-1, Math.min(1, (other.x - it.x) / (it.w / 2)))

const seesawKind = {
  returns: true,
  start(it) {
    it.tilt = it.side
    it.tiltV = 0
    it.blow = 0
    it.ridden = false
    it.struck = new Set()
    it.boards = Array.from({ length: it.w / step }, () => ({ left: 0, top: 0, right: 0, bottom: 0 }))
    shape(it, it.boards)
  },
  // Built into something that moves, its boards move too.
  box(it) {
    if (it.boards.x !== it.x || it.boards.y !== it.y) shape(it, it.boards)
    return it.boards
  },
  step(it, w, dt) {
    const h = w.hero
    let pull = 0
    let mass = 1.5
    const weigh = (other, weight) => {
      const arm = armOf(it, other)
      pull += arm * weight
      mass += Math.abs(arm) * weight
    }
    const ridden = h.ground === it
    if (ridden) {
      weigh(h, h.weight())
      // Walking onto it is no blow, however hard she came down somewhere before.
      if (!it.ridden && h.landing > 0.07) it.blow += armOf(it, h) * h.impact
    }
    it.ridden = ridden
    // Coming down on it is worth far more than standing there.
    for (const other of w.awake) {
      if (other.under === it) {
        weigh(other, (other.weight ?? 1) + w.load(other))
        it.struck.delete(other)
      } else if (other.vy > 120 && other.weight > 0 && !it.struck.has(other)) {
        const above = heightAt(it, other.x) - other.y
        if (above < 0 || above > 14 || Math.abs(other.x - it.x) > it.w / 2) continue
        it.struck.add(other)
        it.blow += armOf(it, other) * other.weight * other.vy
      }
    }
    it.tiltV = (it.tiltV + (pull * 13 * dt + it.blow * 0.028) / mass) * (1 - 0.9 * dt)
    it.blow = 0
    const next = Math.max(-1, Math.min(1, it.tilt + it.tiltV * dt))
    if (next === it.tilt) {
      it.tiltV = 0
      return
    }
    if (!lean(it, w, next)) {
      it.tiltV = 0
      return
    }
    if (Math.abs(next) === 1) hit(it, w)
  },
  paint(it, b) {
    const { x, y, w: wide, tilt, style } = it
    const c = looks[style]
    b.d(ink, x - 13, y - 3, 27, 4)
    for (let n = 0; n < 14; n++) {
      b.d(ink, x - 4 - n * 0.55, y - 16 + n, 9 + n * 1.1, 1)
      b.d(looks.stone.base, x - 3 - n * 0.55, y - 15 + n, 7 + n * 1.1, 1)
      b.d(looks.stone.light, x - 3 - n * 0.55, y - 15 + n, 2, 1)
    }
    for (let n = 0; n < it.boards.length; n++) {
      const [u, v] = [x - wide / 2 + n * step, it.boards[n].top]
      const end = n === 0 || n === it.boards.length - 1
      b.d(ink, u - (n ? 0 : 1), v - 1, step + (end ? 1 : 0), 8)
      b.d(c.base, u, v, step, 6)
      b.d(c.mid, u, v, step, 4)
      if (n % 5 < 2) b.d(c.light, u, v, step, 3)
      b.d(c.rim, u, v, step, 1)
      if (n % 9 === 8) b.d(ink, u + 3, v + 1, 1, 5)
    }
    b.disk(ink, x, y - 15, 4)
    b.disk('#ef9954', x, y - 15, 2)
    b.d(cream, x - 1, y - 17, 2, 1)
    for (const side of [-1, 1]) {
      const v = R(y - 18 + side * tilt * rise)
      b.d(ink, x + side * (wide / 2 - 3) - 3, v - 1, 6, 9)
      b.d('#656985', x + side * (wide / 2 - 3) - 2, v, 4, 7)
      b.d('#efc49a', x + side * (wide / 2 - 3) - 2, v, 4, 1)
    }
  },
}

const heightAt = (it, x) => R(it.y - 18 + ((x - it.x) / (it.w / 2 - step / 2)) * it.tilt * rise)

function shape(it, list) {
  list.x = it.x
  list.y = it.y
  for (const [n, one] of list.entries()) {
    one.left = it.x - it.w / 2 + n * step
    one.right = one.left + step
    one.top = heightAt(it, one.left + step / 2)
    one.bottom = Math.min(it.y, one.top + 6)
  }
}

// Everything on the plank goes with it. If somebody is underneath, it stays.
function lean(it, w, tilt) {
  const h = w.hero
  const before = it.tilt
  const boxes = w.boxes.filter((one) => one.thing === it)
  it.tilt = tilt
  shape(it, boxes)
  const from = [h.x, h.y]
  if (h.ground === it) h.y = heightAt(it, R((h.x - it.x) / step - 0.5) * step + it.x + step / 2)
  let free = w.rests(h.ground, it)
    ? !w.plane.filled(R(h.x), R(h.y) - 34, R(h.y) - 8)
    : fits(w, h, R(h.x), R(h.y))
  for (const other of w.awake) {
    if (other.under !== it) continue
    const top = Math.min(
      ...boxes
        .filter((o) => o.right > other.x - other.w / 2 && o.left < other.x + other.w / 2)
        .map((o) => o.top),
    )
    if (Number.isFinite(top) && top !== other.y) free &&= slide(w, other, other.x, top)
    reseat(other, it)
  }
  for (const one of boxes) {
    if (!free) break
    for (const other of w.boxes) {
      if (other.ledge || other.thing === it || w.rests(other.thing, it)) continue
      if (
        other.left < one.right &&
        other.right > one.left &&
        other.top < one.bottom &&
        other.bottom > one.top
      )
        free = false
    }
  }
  if (free) {
    shape(it, it.boards)
    return true
  }
  it.tilt = before
  shape(it, boxes)
  ;[h.x, h.y] = from
  return false
}

// One end strikes the ground, and whoever stands on the other flies.
function hit(it, w) {
  const speed = Math.abs(it.tiltV)
  it.tiltV = 0
  if (speed < 0.5) return
  const down = it.x + it.tilt * (it.w / 2 - 6)
  w.call('thud', down, it.y, it, 60 + speed * 60)
  dust(w, down, it.y, 10, 5 + speed * 2)
  const h = w.hero
  const fling = (other) => {
    const arm = ((it.x - other.x) * it.tilt) / (it.w / 2)
    return arm > 0.3 ? Math.min(620, speed * arm * 235) : 0
  }
  if (h.ground === it && fling(h) > 190) {
    h.vy = -fling(h)
    h.ground = null
    h.flung = true
  }
  for (const other of w.awake)
    if (other.under === it && fling(other) > 190 && 'vy' in other) {
      other.vy = -fling(other) / Math.sqrt(other.weight ?? 1)
      other.under = null
    }
}

/**
 * A plank on a stone. Whatever is heavier goes down, the farther out the more, and a
 * heavy landing on one end throws whoever stands on the other into the air. Put it on
 * level ground, its letter in the middle.
 *
 * - `wide` squares
 * - `side` which end is down at first, left or right
 * - `style` 'wood', 'iron', 'stone', 'brass'
 *
 * @param {any} [options]
 */
export function seesaw({ wide = 7, side = -1, style = 'wood', ...more } = {}) {
  return { kind: seesawKind, side, style, h: 34, ...more, w: wide * size }
}
