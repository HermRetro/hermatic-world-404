import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import { brush, ink } from '../../../art/brush.js'
import { emit } from '../../../lighting/lights.js'
import { speck } from '../../kit/paint/raster.js'
import { block, gap, ground, open } from './block.js'
import { places } from './places.js'
import { homeOf } from '../homes/landmark.js'

// The icefall. The tank of the railway high above has leaked since Tuesday, and here it stands. The sledge
// that breaks it is in `sledge.js`; what stays open is the shape of the sledge and all that was on it.
const { left, right } = places.ice
const R = Math.round
const S = Math.sin
const deck = -734
const lasts = 1.1
/** Where the sledge comes to rest. */
export const bench = 8120
const middle = (left + right) / 2
const [west, east] = [left - 6, right + 6]
const low = ground(west) + 2
const [white, light, mid, blue, deep] = ['#f4fdff', '#bfe6f6', '#83bfe0', '#4f86b8', '#2f5688']

// Once the piece from the bottom of the frozen lake is home it all lets go, and what runs here is `homes/still.js`.
const thawed = homeOf('still')
const falls = 1.5

// ---- the ice

const wide = east - west
const tall = low - deck
const share = (x) => (x - west) / wide
/** How far down it reaches: every strand ends in a point of its own, a little over the road. */
// Thick and thin ones side by side, each with a point and a beginning of its own.
const strands = []
for (let x = west, n = 0; x < east; n++) {
  const size = Math.min(5 + R(speck(n, 11) * speck(n, 12) * 15), east - x)
  strands.push({ from: x, size, n })
  x += size
}
const columns = strands.flatMap((one) =>
  Array.from({ length: one.size }, (_, i) => ({ ...one, u: (i + 0.5) / one.size })),
)
const footOf = (x) => {
  const { u, size, n } = columns[x - west]
  const point = Math.abs(2 * u - 1) ** 1.6 * (4 + size)
  return ground(x) - gap + 1 - R(point + speck(n, 4) * 6)
}
/** How far up it reaches: it runs together towards the drop it began with. */
const headOf = (x) => {
  const off = Math.abs(2 * share(x) - 1)
  const { u, size, n } = columns[x - west]
  if (off < 0.2) return deck
  return R(
    deck +
      ((off - 0.2) / 0.8) ** 0.6 * 280 +
      speck(n, 7) * 40 +
      (1 - Math.sin(u * Math.PI)) * size * 0.8,
  )
}

/** The outline of the sledge with two sacks on it, as wide as the ice: how high the hole is at `x`. */
export function outline(x) {
  const p = (x - left) / (right - left)
  if (p < 0.1) return R(40 + p * 60)
  if (p < 0.16) return 36
  const sack = (from, to, high) => {
    const u = (p - from) / (to - from)
    return u > 0 && u < 1 ? high - R(Math.abs(2 * u - 1) ** 4 * 14) : 0
  }
  if (p > 0.92) return p > 0.97 ? 40 : 52
  return Math.max(38, sack(0.17, 0.55, 64), sack(0.5, 0.9, 60))
}

let whole = null
let broken = null
function draw() {
  const image = canvas(wide, tall)
  const { d } = brush(image.getContext('2d'))
  for (let x = 0; x < wide; x++) {
    const at = west + x
    const { u, size, n } = columns[x]
    const top = headOf(at) - deck
    const foot = footOf(at) - deck
    // Round, lit from the west, and some of them lie farther back.
    const back = speck(n, 8) > 0.68 ? 1 : 0
    const tones = [light, mid, blue, deep, '#24446f']
    for (let v = top; v < foot; v++) {
      // It froze a little further every night, and every night left a swelling.
      const night = 23 + (n % 3) * 9
      const swell = ((v + n * 13) % night) / night
      const knot = Math.abs(swell - 0.5) > 0.42 ? (u < 0.45 ? -0.7 : 0.6) : 0
      const round = u * 3.1 + back + knot + (v < 60 ? 0.6 : 0) + 0.5 * S(v * 0.021 + n * 2.3)
      d(tones[Math.max(0, Math.min(4, R(round)))], x, v)
    }
    const shine = size > 6 ? R(size * 0.3) : -1
    if (x === strands[n].from - west + shine)
      for (let v = top + 9 + R(speck(n, 1) * 20); v < foot - 8; v += 21 + R(speck(n, v) * 26))
        d(white, x, v, 1 + (size > 11 ? 1 : 0), Math.min(6 + R(speck(v, n) * 14), foot - v - 4))
    d(ink, x, foot - 1, 1, 2)
    d(ink, x, top)
    if (u > 1 - 1 / size) d('#24446f', x, top, 1, foot - top)
  }
  d(ink, 0, headOf(west) - deck, 1, footOf(west) - headOf(west))
  d(ink, wide - 1, headOf(east - 1) - deck, 1, footOf(east - 1) - headOf(east - 1))
  return image
}

// The same without what the sledge took with it, and white where it broke.
function hole(from) {
  const image = canvas(wide, tall)
  const { ctx, d } = brush(image.getContext('2d'))
  for (let x = 0; x < wide; x++) {
    const at = west + x
    const foot = ground(at) - outline(Math.max(left, Math.min(right, at))) - deck
    ctx.drawImage(from, x, 0, 1, foot, x, 0, 1, foot)
    d(white, x, foot - 2, 1, 2)
    d(ink, x, foot, 1, 1)
  }
  return image
}

// A crack where the sledge struck, and longer ones when it was heavier.
function crack(d, x, y, long) {
  for (const [n, [a, b]] of [
    [-1, -0.5],
    [-1, 0.35],
    [-0.5, -1],
    [-0.8, 0.9],
  ].entries()) {
    let [u, v] = [x, y]
    for (let i = 0; i < long * (1 - n * 0.16); i++) {
      u += a
      v += b + S(i * 1.3 + n) * 0.7
      d(i % 3 ? white : ink, u, v, 1, 1)
    }
  }
}

/** The whole fall comes down at once, from the top, and is gone behind the edge of the road. */
function sink(ctx, age) {
  broken ??= hole(whole)
  const down = R((age / falls) ** 2 * tall)
  for (let x = 0; x < wide; x += 4) {
    const left = ground(west + x) - deck - down
    if (left > 0) ctx.drawImage(broken, x, 0, 4, left, west + x, deck + down, 4, left)
  }
}

const shards = Array.from({ length: 16 }, (_, n) => ({
  x: speck(n, 1),
  up: 12 + speck(n, 2) * 50,
  fast: -30 - 90 * speck(n, 3),
  high: 60 + 90 * speck(n, 4),
  size: 3 + R(speck(n, 5) * 5),
}))

// It stands on a hill and is no less a bench for that.
const seats = Array.from({ length: 6 }, (_, n) => {
  const x = bench - 24 + n * 8
  return { left: x, right: x + 8, top: ground(x + 4) - 17, bottom: ground(x + 4), ledge: true }
})

export const ice = block({
  id: 'ice',
  tall: 116,
  lasts,
  start(it, w) {
    it.cracked = 0
    it.hit = -9
    it.thaw = w.on(it.land, thawed) ? Infinity : null
  },
  // The sledge stays there and is a bench.
  after: () => seats,
  step(it, w, dt) {
    if (it.thaw !== null) {
      it.thaw += dt
      // Nothing is left that could shut the road.
      if (it.since === null) open(w, 'ice')
    } else if (w.on(it.land, thawed)) {
      it.thaw = 0
      w.call('crack', middle, it.y - 90, it, 300)
      w.noise('freeze', middle, it.y - 60)
    }
    if (it.since === null && w.ticks % 700 === 0) w.noise('ice-creak', middle, it.y - 80, { soft: true })
  },
  paint(it, { ctx, d }, w, t, u) {
    if (it.thaw >= falls) return
    whole ??= draw()
    if (it.thaw !== null) return sink(ctx, it.thaw)
    const alpha = ctx.globalAlpha
    const shakes = !w.reduced && w.time - it.hit < 0.3 ? R(S(w.time * 60)) : 0
    // The post of the railway is seen through it.
    ctx.globalAlpha = alpha * 0.84
    if (!u) ctx.drawImage(whole, west + shakes, deck)
    else {
      broken ??= hole(whole)
      // As far as the sledge has come.
      const at = R(wide * (1 - Math.min(1, u * 1.7)))
      if (at) ctx.drawImage(whole, 0, 0, at, tall, west, deck, at, tall)
      if (at < wide) ctx.drawImage(broken, at, 0, wide - at, tall, west + at, deck, wide - at, tall)
    }
    ctx.globalAlpha = alpha
    if (!u && it.cracked) crack(d, right + 3, ground(right) - 24, it.cracked * 26)
    if (u && u < 1)
      for (const one of shards) {
        const age = it.since - (1 - one.x) * 0.5
        if (age < 0) continue
        const x = R(left + one.x * (right - left) + one.fast * age)
        const y = R(ground(x) - one.up - one.high * age + 260 * age * age)
        if (y > ground(x)) continue
        d(ink, x - 1, y - 1, one.size + 2, one.size + 1)
        d(light, x, y, one.size, one.size - 1)
        d(white, x, y, one.size - 1)
      }
    emit(ctx, middle, it.y - 90, 80, '#8fd6ff', 0.35)
  },
})
