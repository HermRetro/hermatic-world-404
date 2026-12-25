import { clamp } from '@hermretro/hermatic-engine/core/math'
import { ink, cream, peach } from '../../../../art/brush.js'
import { seen } from '../../../kit/paint/flood.js'
import { greats, squares } from '../../../squares/list.js'
import { places } from '../../../places.js'
import { prompts } from '../../../words.js'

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
function picture({ d }, w, x, y, n, dot = 1) {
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
    d(lit ? '#ffd36e' : '#c98446', a, b, dot, dot)
  }
  const [a, b] = at(w.hero.x, w.hero.y - 16)
  d('#ffffff', a - (dot >> 1), b - dot, 2 * dot, dot)
  d('#05070f', a - (dot >> 1), b, 2 * dot, dot)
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

function putBack(it) {
  it.near = 0
  it.sign = { y: -it.up - 4 }
}

const kind = {
  layer: -4,
  reach: 30,
  start: putBack,
  prompt: (it, w) => (!w.hero.ground ? null : it.near ? prompts.close : prompts.look),
  use(it, w) {
    if (it.near) putBack(it)
    else {
      it.near = 1
      it.sign = { x: w.hero.x - it.x, rise: 49 }
    }
    w.noise(it.near ? 'map-open' : 'paper', it.x, it.y - 30)
    return 'operate'
  },
  // Held close until she goes on.
  step(it, w) {
    const h = w.hero
    if (it.near && (Math.abs(h.vx) > 20 || !h.ground || !w.here(it) || !w.touching(it, h, kind.reach)))
      putBack(it)
  },
  paint(it, b, w) {
    const [x, y] = [R(it.x) - (wide >> 1), R(it.y) - it.up - high]
    // The rail and its two brass hooks stay on the wall when she takes the map down.
    b.d(ink, x + 6, y - 6, wide - 12, 6)
    b.d('#84614f', x + 7, y - 5, wide - 14, 4)
    for (const u of [x + 13, x + wide - 15]) {
      b.d(ink, u - 1, y - 5, 5, 10)
      b.d(peach, u, y - 4, 3, 8)
      b.d(cream, u, y - 4, 2, 2)
    }
    if (it.near) return
    picture(b, w, x, y, 1)
    eight(b, w, R(it.x) - 36, R(it.y) - it.up + 6)
  },
  near(it, b, w) {
    if (!it.near) return
    // Leave room for the name of the land above the map and the key below it.
    const { left, right, top, bottom } = seen(b)
    const y = R(w.hero.y) - 80
    const room = Math.max(high, y - top - Math.ceil((bottom - top) * 0.22))
    const width = Math.min(2 * wide, right - left - 18, Math.floor((room * wide) / high))
    const n = width / wide
    const x = clamp(R(w.hero.x - width / 2), left + 9, right - width - 9)
    picture(b, w, x, y - R(n * high), n, 2)
    const middle = x + (width >> 1)
    b.d(ink, middle - 40, y + 2, 80, 12)
    eight(b, w, middle - 35, y + 4)
  },
}

/** The strip on the wall, `up` pixels over the floor. */
export const worldStrip = { id: 'world-strip', kind, w: wide, h: high, up: 26, free: true }
