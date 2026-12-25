import { ink, cream, peach } from '../../../../art/brush.js'
import { greats, squares } from '../../../kit/parts/squares/list.js'
import { places } from '../../../places.js'

// The smallest room has the whole world on its wall, two dots a screen: every land a little field of its own
// colour, somebody black and white in it who goes where she goes, and a slow gold dot for every square that has
// not found home yet, there where it lies.
const R = Math.round
const left = Math.min(...places.map((one) => one.left))
const right = Math.max(...places.map((one) => one.right))
const top = Math.min(...places.map((one) => one.top))
const bottom = Math.max(...places.map((one) => one.bottom))
/** World pixels to one of the picture, on the wall. */
const scale = 192
const [wide, high] = [R((right - left) / scale), R((bottom - top) / scale)]
const road = { left: -2640, right: 9680, top: 60, bottom: 200 }

const spots = Object.entries(squares)
  .filter(([, one]) => one.lies.length > 2)
  .map(([art, one]) => ({ art, x: Number(one.lies[1]), y: Number(one.lies[2]) - 8 }))

const dim = (hex) => hex + 'b8'
/** The picture with its upper left corner at x, y, `n` pixels to one of its own. */
function picture({ d }, w, x, y, n) {
  const at = (u, v) => [x + R(((u - left) / scale) * n), y + R(((v - top) / scale) * n)]
  d(ink, x - 3, y - 3, wide * n + 6, high * n + 6)
  d('#84614f', x - 2, y - 2, wide * n + 4, high * n + 4)
  d(peach, x - 2, y - 2, wide * n + 4, 1)
  d('#141a38', x, y, wide * n, high * n)
  d('#232a5a', x, y + R(high * n * 0.3), wide * n, R(high * n * 0.12))
  const [r0, r1] = [at(road.left, road.top), at(road.right, road.bottom)]
  d('#694459', r0[0], r0[1], r1[0] - r0[0], Math.max(1, r1[1] - r0[1]) + n)
  for (const one of places) {
    const [a, b] = [at(one.left, one.top), at(one.right, one.bottom)]
    d(dim(one.tint), a[0], a[1], b[0] - a[0], b[1] - a[1])
    d(one.tint, a[0], a[1], b[0] - a[0], 1)
  }
  for (const [i, { art, x: u, y: v }] of spots.entries()) {
    if (w.found.has('home:' + art) || w.found.has('square:' + art)) continue
    const [a, b] = at(u, v)
    // They glow one after the other, each once in five seconds.
    const lit = w.reduced || Math.sin(w.time * 1.25 + i * 1.9) > -0.3
    d(lit ? '#ffd36e' : '#c98446', a, b, n, n)
  }
  const [a, b] = at(w.hero.x, w.hero.y - 16)
  d('#ffffff', a - (n >> 1), b - n, 2 * n, n)
  d('#05070f', a - (n >> 1), b, 2 * n, n)
}

const great = Object.keys(greats)
/** One small field for each great square, gold once it is where it was cut from. */
function eight({ d }, w, x, y) {
  for (const [i, name] of great.entries()) {
    d(ink, x + i * 9, y, 7, 7)
    d(w.found.has('on:road/home-' + name) ? '#ffd36e' : '#3a3656', x + 1 + i * 9, y + 1, 5, 5)
    if (w.found.has('on:road/home-' + name)) d(cream, x + 1 + i * 9, y + 1, 4, 1)
  }
}

const kind = {
  layer: -4,
  reach: 30,
  start: (it) => (it.near = 0),
  prompt: () => 'Look',
  use(it, w) {
    it.near = it.near ? 0 : 1
    w.noise(it.near ? 'map-open' : 'paper', it.x, it.y - 30)
    return 'operate'
  },
  // Held close until she goes on.
  step(it, w) {
    const h = w.hero
    if (it.near && (Math.abs(h.vx) > 20 || !h.ground || Math.abs(h.x - it.x) > 90)) it.near = 0
  },
  paint(it, b, w) {
    const [x, y] = [R(it.x) - (wide >> 1), R(it.y) - it.up - high]
    picture(b, w, x, y, 1)
    eight(b, w, R(it.x) - 36, R(it.y) - it.up + 6)
  },
  near(it, b, w) {
    if (it.near) picture(b, w, R(w.hero.x) - wide, R(w.hero.y) - 60 - high * 2, 2)
  },
}

/** The strip on the wall, `up` pixels over the floor. */
export const worldStrip = { id: 'world-strip', kind, w: wide, h: high, up: 26, free: true }
