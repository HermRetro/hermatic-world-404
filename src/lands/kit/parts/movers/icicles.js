import { ink } from '../../../../art/brush.js'
import { size } from '../../tiles.js'
import { floorUnder, sheet, shelf, span } from '../machinery.js'
import { fallen, lands, slab } from './shared.js'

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

// Every icicle breaks into three, and the lowest piece falls first: from where to where, and how late.
function pieces(it) {
  const list = []
  const left = it.x - it.w / 2
  for (let n = 0; n < (it.w / size) * 2; n++) {
    const tall = R(longOf(n, it.h)) + 1
    const late = Math.abs(left + n * 8 + 3 - it.from) / 420
    for (let k = 0; k < 3; k++) {
      const [from, to] = [R((tall * k) / 3), R((tall * (k + 1)) / 3)]
      list.push({ n, x: left + n * 8 + 4, from, to, late: late + (2 - k) * 0.06 })
    }
  }
  return list
}
// Where there is no ground below, a piece falls so far.
const deep = 600

function shatter(it, w, x) {
  if (it.broken) return
  it.broken = true
  it.age = 0
  it.from = x
  it.parts = pieces(it).map((one) => {
    const foot = floorUnder(w, one.x, it.y - 6, deep / size)
    return { ...one, far: foot === null ? deep : foot - (it.y - it.h + one.to) }
  })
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
    it.parts = []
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
    if (!it.broken) return
    for (const { x, to, late, far } of it.parts)
      if (far < deep && lands(it.age - late, dt, far))
        w.puff({
          x,
          y: it.y - it.h + to + far - 2,
          vy: -30,
          wide: 3,
          count: 3,
          gravity: 260,
          floor: it.y - it.h + to + far,
          colors: [ice.light, ice.mid, ice.rim],
        })
    if (!it.back || it.age < it.back) return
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
    // On the ground each piece goes to splinters.
    for (const { n, from, to, late, far } of it.parts) {
      const fall = fallen(it.age - late)
      if (fall < far) draw(b.ctx, left, top + fall, from, to, n * 8 + 1, n * 8 + 9)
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
