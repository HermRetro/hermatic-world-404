import { ink } from '../../../../art/brush.js'
import { size } from '../../tiles.js'
import { deck, bar, rope, span, dust, floorUnder, roofOver } from '../machinery.js'
import { fallen, lands, slab } from './shared.js'

const R = Math.round
const S = Math.sin
// Where there is no ground below, a square falls so far.
const deep = 600
const lateOf = (n) => ((n * 7) % 5) * 0.05

// It goes to pieces: every square of it falls to whatever ground lies under it.
function part(it, w) {
  it.state = 'gone'
  it.age = 0
  it.fall = Array.from({ length: it.w / size }, (_, n) => {
    const foot = floorUnder(w, it.x - it.w / 2 + (n + 0.5) * size, it.y, deep / size)
    return foot === null ? deep : foot - it.y
  })
  w.call('crack', it.x, it.y, it, 220)
  dust(w, it.x, it.y, it.w / 2, 12)
}

function give(it, w) {
  if (it.state !== 'whole') return
  it.state = 'loose'
  it.age = 0
  w.call('creak', it.x, it.y, it, 120)
}
// It bears whoever walks, and no jump.
function hit(it, w, speed) {
  if (speed >= it.force) give(it, w)
}

const crumbleKind = {
  returns: true,
  start(it, w) {
    it.state = 'whole'
    it.age = 9
    it.shake = 0
    it.ends = [-1, 1].map((side) => holds(it, w, side))
  },
  hear(it, w, { name, by }) {
    if (it.by !== 'landed' || name !== 'thud' || by?.what === undefined) return
    if (Math.abs(by.x - it.x) < (it.w + by.w) / 2 && Math.abs(by.y - it.y + it.h) < 3)
      hit(it, w, by.speed)
  },
  box: (it) => (it.state === 'gone' ? null : slab(it, it.style !== 'stone')),
  step(it, w, dt) {
    it.age += dt
    if (it.state === 'whole') {
      const h = w.hero
      if (it.by === 'landed' && h.ground === it && h.landing > 0.07) hit(it, w, h.impact)
      else if (it.by !== 'landed' && w.load(it)) give(it, w)
    } else if (it.state === 'loose') {
      if (R(it.age * 9) !== R((it.age - dt) * 9))
        w.puff({ x: it.x, y: it.y - 4, vy: 10, wide: it.w / 2, count: 2, gravity: 190, life: 0.5 })
      if (it.age < it.after) return
      return part(it, w)
    }
    if (it.state !== 'gone') return
    for (const [n, far] of it.fall.entries())
      if (far < deep && lands(it.age - lateOf(n), dt, far))
        dust(w, it.x - it.w / 2 + (n + 0.5) * size, it.y + far, size / 2, 4)
    if (it.back && it.age > it.back) {
      const box = slab(it)
      const h = w.hero
      if (h.x + 9 > box.left && h.x - 9 < box.right && h.y > box.top && h.y - 34 < box.bottom) return
      for (const o of w.boxes)
        if (o.left < box.right && o.right > box.left && o.top < box.bottom && o.bottom > box.top) return
      it.state = 'whole'
      it.age = 0
      w.noise('wood', it.x, it.y)
      dust(w, it.x, it.y, it.w / 2, 5)
    }
  },
  paint(it, b, w) {
    const { x, w: wide, style, state, age } = it
    const [left, top] = [x - wide / 2, it.y - it.h]
    for (const end of it.ends) support(b, end, top, state === 'gone')
    const draw = deck(wide, style)
    const loose = state === 'loose' && !w.reduced
    for (let n = 0; n < wide / size; n++) {
      let dy = 0
      const cut = [
        n * size + (n ? 3 : 0),
        Math.min(wide + 6, (n + 1) * size + (n === wide / size - 1 ? 6 : 3)),
      ]
      if (loose) dy = R(S(age * 46 + n * 2.1) * Math.min(1, age * 5))
      if (state === 'gone') {
        dy = fallen(age - lateOf(n))
        if (dy >= it.fall[n]) {
          // Shortly before it is back each square slides up again.
          const left = it.back ? it.back - age - n * 0.06 : 9
          if (left > 0.35) continue
          dy = Math.max(0, left) * 40
        }
      }
      draw(b.ctx, left, top + dy, cut[0], cut[1])
    }
  },
}

// What an end lies on: a wall beside it, a rope from the roof or a post from below.
function holds(it, w, side) {
  const x = it.homeX + (side * it.w) / 2
  const y = it.homeY - it.h
  if (w.plane.filled(x + side * 4, y + 4, y + 12)) return { how: 'wall', x, side }
  const roof = roofOver(w, x - side * 5, y - 2)
  const foot = floorUnder(w, x - side * 5, y + size, 9)
  if (foot !== null && (roof === null || foot - y < y - roof))
    return { how: 'post', x: x - side * 5, side, to: foot }
  return { how: 'rope', x: x - side * 5, side, to: roof ?? y - 60 }
}
function support(b, { how, x, side, to }, top, broken) {
  if (how === 'wall' && broken) {
    // Only its stump is left in the wall, and two splinters.
    bar(b, ink, x - side * 5 - 1, top + 15, x, top + 22, 4)
    bar(b, '#bf7161', x - side * 4, top + 16, x, top + 21, 2)
    for (const [u, v] of [[5, 14], [6, 17]]) b.d('#efc49a', x - side * u, top + v, 2, 1) // prettier-ignore
  } else if (how === 'wall') {
    bar(b, ink, x - side * 13 - 1, top + 9, x, top + 22, 4)
    bar(b, '#bf7161', x - side * 12, top + 10, x, top + 21, 2)
  } else if (how === 'post') {
    b.d(ink, x - 3, top + 8, 7, to - top - 8)
    b.d('#694459', x - 2, top + 8, 5, to - top - 8)
    b.d('#bf7161', x - 2, top + 8, 1, to - top - 8)
    b.d(ink, x - 6, top + 11, 13, 5)
    b.d('#9f514b', x - 5, top + 12, 11, 3)
  } else {
    rope(b, x, to, top + 13)
    b.d(ink, x - 5, top + 11, 11, 6)
    b.d('#656985', x - 4, top + 12, 9, 4)
    b.d('#efc49a', x - 4, top + 12, 9, 1)
  }
}

/**
 * Boards or stone that shake when something steps on them, fall square by square and
 * come back. Its letter is the middle square; the surface lies on its upper line. The
 * ends find a wall, a post or a rope by themselves.
 *
 * - `wide` squares
 * - `by` 'load', or 'landed': it bears whoever walks over it and breaks when somebody or something lands on it
 * - `force` with 'landed': how hard, in pixels a second; 200 is a small jump
 * - `after` seconds until they fall
 * - `back` seconds until they are back, 0 for never
 * - `style` 'wood', 'iron', 'stone', 'brass'; stone cannot be jumped through from below
 *
 * @param {any} [options]
 */
export function crumble({
  wide = 3,
  by = 'load',
  force = 200,
  after = by === 'landed' ? 0.12 : 0.6,
  back = 4,
  style = 'wood',
  ...more
} = {}) {
  return {
    kind: crumbleKind,
    by,
    force,
    after,
    back,
    style,
    h: size,
    free: true,
    ...more,
    ...span(wide, more),
  }
}
