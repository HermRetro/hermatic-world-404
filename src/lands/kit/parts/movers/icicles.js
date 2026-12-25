import { ink } from '../../../../art/brush.js'
import { size } from '../../tiles.js'
import { floorUnder, sheet, shelf, span } from '../machinery.js'
import { slab } from './shared.js'

const R = Math.round
const ice = { deep: '#2b4a78', base: '#4f7fae', mid: '#86b8d6', light: '#c4ecf2', rim: '#fff3e0' }

// How long each of them is: two on a square, no neighbours alike.
const longOf = (n, long) => long - (((n * 7) % 5) * long) / 14
const picture = shelf((count, long) =>
  sheet(count * 8 + 2, long + 2, (b) => {
    b.d(ink, 0, 0, count * 8 + 2, 5)
    b.d(ice.mid, 1, 0, count * 8, 4)
    b.d(ice.light, 1, 0, count * 8, 1)
    for (let n = 0; n < count; n++) {
      const tall = R(longOf(n, long))
      const x = n * 8 + 5
      for (let v = 0; v < tall; v++) {
        const half = Math.max(0.5, 4 * (1 - v / tall) ** 0.7)
        const [left, wide] = [R(x - half), Math.max(1, R(half * 2))]
        b.d(ink, left - 1, v, wide + 2, 1)
        b.d(v % 11 < 8 ? ice.base : ice.deep, left, v, wide, 1)
        if (wide > 2) b.d(ice.light, left, v, 1, 1)
        if (wide > 4) b.d(ice.mid, left + 1, v, 2, 1)
      }
      b.d(ink, x - 1, tall, 2, 1)
      b.d(ice.rim, x - 3, 4, 1, R(tall * 0.35))
    }
  }),
)

function shatter(it, w, x) {
  if (it.broken) return
  it.broken = true
  it.age = 0
  it.from = x
  it.floor = floorUnder(w, it.x, it.y - 6, 12) ?? Infinity
  if (!it.back) w.keep(it)
  w.call('crack', it.x, it.y - it.h / 2, it, 240, { sound: 'ice' })
  w.puff({
    x: it.x,
    y: it.y - it.h * 0.6,
    vy: 20,
    spread: 60,
    wide: it.w / 2,
    tall: it.h / 2,
    count: 18,
    gravity: 300,
    colors: [ice.light, ice.mid, ice.rim],
  })
}

const icicleKind = {
  layer: 1,
  start(it, w) {
    it.broken = !it.back && w.kept(it)
    it.age = 9
    it.from = it.homeX
    it.floor = Infinity
    it.y = it.homeY + it.h
  },
  box: (it) => (it.broken ? null : slab(it)),
  // She breaks it before it stops her, if she is fast enough.
  push(it, w, h, input, dt) {
    if (it.broken || Math.hypot(h.vx, h.vy) < it.force) return
    const [x, y] = [h.x + h.vx * dt * 1.5, h.y + h.vy * dt * 1.5]
    const near = Math.abs(x - it.x) < it.w / 2 + 7 && y > it.y - it.h - 1 && y - (h.low ? 20 : 35) < it.y
    if (near) shatter(it, w, h.x)
  },
  hear(it, w, { name, by }) {
    if (name !== 'thud' || by?.what === undefined || by.speed < it.force) return
    const beside = Math.abs(by.x - it.x) < (it.w + by.w) / 2 + 6
    if (beside && by.y > it.y - it.h - 4 && by.y - by.h < it.y + 6) shatter(it, w, by.x)
  },
  step(it, w, dt) {
    it.age += dt
    if (!it.broken || !it.back || it.age < it.back) return
    const h = w.hero
    if (h && w.touching(it, h, 4)) return
    it.broken = false
    it.age = 0
  },
  paint(it, b, w) {
    const count = (it.w / size) * 2
    const [left, top] = [R(it.x) - it.w / 2 - 1, R(it.y) - it.h]
    const draw = picture(count, it.h)
    // Grown again, it comes out of the roof.
    const grown = w.reduced ? 1 : Math.min(1, it.age * 1.5)
    if (!it.broken) return draw(b.ctx, left, top - R((1 - grown) * it.h), R((1 - grown) * it.h))
    if (it.age > 1.2) return
    for (let n = 0; n < count; n++) {
      const late = Math.abs(left + n * 8 + 4 - it.from) / 420
      const age = Math.max(0, it.age - late)
      const fall = 480 * age * age
      // On the ground it goes to splinters.
      const end = Math.min(it.h + 2, it.floor - top - fall)
      if (fall < 200) draw(b.ctx, left, top + fall, 0, end, n * 8 + 1, n * 8 + 9)
    }
  },
}

/**
 * A curtain of icicles under a roof. It stops whoever walks into it, and breaks when she runs or jumps
 * against it or something is thrown at it. Its letter is the middle square under the roof.
 *
 * - `wide`, `long` squares
 * - `force` how fast that takes, in pixels a second; she gets to 196
 * - `back` seconds until it has grown again; without them it is broken for good
 *
 * @param {any} [options]
 */
export function icicles({ wide = 2, long = 4, force = 150, back = 0, ...more } = {}) {
  return { kind: icicleKind, force, back, h: long * size, hang: true, ...more, ...span(wide, more) }
}
