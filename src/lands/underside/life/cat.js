import { ink } from '../../../art/brush.js'
import { size } from '../../kit/tiles.js'
import { upended } from '../../kit/parts/loads/side.js'

// The cat takes no notice of any of this. It goes along the floor, up the wall and along the ceiling at one and the
// same pace, and lies down on whichever clock it likes. Water does not turn it over. It only looks.
const R = Math.round
const pace = 22
const [sleeps, looks, strokes] = [26, 4, 2.4]
const [cream, coat, eye] = ['#fff3bb', '#3a2f55', '#ffcc87']
const [left, top] = [1200, 2564]
const x = (col) => left + col * size
const y = (row) => top + row * size

/**
 * Its way through the bath house, from where it lies on the floor's clock to where it lies on the other: places,
 * and which way out from the wall it stands there.
 */
const way = [
  { x: x(146), y: y(15) - 66, out: [0, -1] },
  { x: x(147.2), y: y(15), out: [0, -1], leaps: true },
  { x: x(149), y: y(15), out: [0, -1] },
  { x: x(150), y: y(14), out: [0, -1] },
  { x: x(158), y: y(14), out: [0, -1] },
  { x: x(158), y: y(6), out: [-1, 0] },
  { x: x(147.2), y: y(6), out: [0, 1] },
  { x: x(146), y: y(6) + 66, out: [0, 1], leaps: true },
]
const legs = way.slice(1).map((to, n) => {
  const from = way[n]
  return { from, to, long: Math.hypot(to.x - from.x, to.y - from.y) }
})
const long = legs.reduce((sum, leg) => sum + leg.long, 0)

/** Where it is so many pixels along its way: a place, which way is up for it, and whether it leaps there. */
function along(far) {
  for (const { from, to, long } of legs) {
    if (far > long) {
      far -= long
      continue
    }
    const u = far / long
    const leaps = !!to.leaps
    return {
      x: from.x + (to.x - from.x) * u,
      y: from.y + (to.y - from.y) * (leaps ? (to.out[1] < 0 ? u * u : 1 - (1 - u) ** 2) : u),
      out: leaps
        ? to.out
        : to.out[0]
          ? to.out
          : from.out[0]
            ? to.out
            : from.out[1] === to.out[1]
              ? to.out
              : from.out,
      leaps,
    }
  }
  const last = way.at(-1)
  return { x: last.x, y: last.y, out: last.out, leaps: false }
}

const kind = {
  layer: 3,
  reach: 14,
  start(it) {
    Object.assign(it, { far: 0, dir: 1, rest: sleeps * 0.6, stroked: -9, wet: -9, turned: false })
    place(it)
  },
  prompt: () => 'Stroke',
  use(it, w) {
    it.stroked = w.time
    w.noise('cat', it.x, it.y)
    return 'use'
  },
  // A bucket has been emptied over it.
  splashed(it, w) {
    it.wet = w.time
  },
  step(it, w, dt) {
    if (w.time - it.stroked < strokes || w.time - it.wet < looks) return
    if (it.rest > 0) return void (it.rest -= dt)
    it.far += it.dir * pace * dt * (along(it.far).leaps ? 4 : 1)
    if (it.far <= 0 || it.far >= long) {
      it.far = Math.max(0, Math.min(long, it.far))
      it.dir = -it.dir
      it.rest = sleeps
    }
    place(it)
  },
  paint(it, b, w, t) {
    const awake = w.time - it.stroked < strokes || w.time - it.wet < looks
    const draw = it.rest > 0 ? asleep : walking
    if (it.side) return sideways(it, b, w, t)
    const drawn = () => draw(b, R(it.x), R(it.y), it, { awake, w, t })
    if (it.turned) upended(it, b, drawn)
    else drawn()
  },
}

function place(it) {
  const at = along(it.far)
  it.x = at.x
  it.side = at.out[0]
  it.turned = at.out[1] > 0
  it.y = R(at.y) + (it.turned ? it.h : 0)
  it.leaps = at.leaps
}

function asleep(b, x, y, it, { awake, w, t }) {
  const breath = !w.reduced && Math.sin(t * 1.7) > 0 ? 1 : 0
  b.d(ink, x - 9, y - 7 - breath, 18, 7 + breath)
  b.d(ink, x - 7, y - 9 - breath, 13, 3)
  b.d(coat, x - 6, y - 9 - breath, 9, 1)
  b.d(ink, x - 12, y - 8, 8, 7)
  b.d(ink, x - 12, y - 10, 2, 2)
  b.d(ink, x - 6, y - 10, 2, 2)
  b.d(cream, x - 5, y - 2, 4, 2)
  b.d(cream, x + 1, y - 2, 4, 2)
  b.d(awake ? eye : '#8f4d63', x - 11, y - 6, 2, 1)
  // The tail hangs over the edge of the clock, and is not asleep.
  const swing = w.reduced ? 0 : R(1.6 * Math.sin(t * 1.3))
  for (let v = 0; v < 9; v++) b.d(ink, x + 8 + R((swing * v) / 9), y - 3 + v, 2, 1)
}

function walking(b, x, y, it, { awake, w, t }) {
  const s = it.dir * (it.turned ? -1 : 1)
  const step = awake || w.reduced || it.leaps ? 0 : Math.floor(t * 5) % 2
  const at = (u, wide) => (s > 0 ? x + u : x - u - wide)
  b.d(ink, x - 8, y - 9, 16, 6)
  b.d(coat, x - 6, y - 9, 11, 1)
  b.d(ink, at(6, 8), y - 14, 8, 7)
  b.d(ink, at(6, 2), y - 16, 2, 2)
  b.d(ink, at(12, 2), y - 16, 2, 2)
  b.d(eye, at(11, 2), y - 12, 2, awake ? 2 : 1)
  for (const [n, u] of [-7, -3, 3, 6].entries()) {
    const v = (n + step) % 2
    b.d(ink, at(u, 2), y - 4, 2, 4 - v)
    b.d(cream, at(u, 2), y - 1 - v, 2, 1)
  }
  for (let v = 0; v < 9; v++) b.d(ink, at(-9 - (v > 5 ? 1 : 0), 2), y - 8 - v, 2, 1)
}

// On a wall. The same cat, its feet on the tiles, and no quicker.
function sideways(it, b, w, t) {
  const [x, y] = [R(it.x), R(it.y)]
  const d = (tone, u, v, wide = 1, tall = 1) => b.d(tone, x + v, y - u - wide, tall, wide)
  walking({ d }, 0, 0, { dir: it.dir, turned: false, leaps: false }, { awake: false, w, t })
}

export const cat = () => ({ id: 'cat', kind, x: way[0].x, y: way[0].y, w: 20, h: 14 })
