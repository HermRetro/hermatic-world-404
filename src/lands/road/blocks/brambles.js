import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import { brush, ink } from '../../../art/brush.js'
import { still } from '../../kit/paint/decor.js'
import { speck } from '../../kit/paint/raster.js'
import { block, gap, ground } from './block.js'
import { places } from './places.js'

// The brambles. Whoever comes from the lake hears birds in there, and they stop at once. On the other side
// stands somebody who has nothing against thorns at all, see `goat.js`.
const { left, right } = places.brambles
const R = Math.round
const S = Math.sin
const middle = (left + right) / 2
const lasts = 9
const [west, east] = [left - 9, right + 9]
const wide = east - west
const low = Math.max(ground(west), ground(east)) + 4
const [night, dark, green, leaf, lit] = ['#1d3b46', '#265049', '#3a6f58', '#5b9566', '#a3c878']
const [cane, bright, thorn] = ['#6d3746', '#a45658', '#efc9a0']

// ---- the thicket

const share = (x) => (x - west) / wide
const high = (x) => {
  const round = Math.max(0, 1 - Math.abs(2 * share(x) - 1) ** 4.5) ** 0.45
  return round * (121 + S(x * 0.09) * 7 + S(x * 0.23) * 3)
}
const tall = 150
const top = low - tall

function draw() {
  const image = canvas(wide, tall)
  const { ctx, d, disk } = brush(image.getContext('2d'))
  ctx.translate(-west, -top)
  for (let x = west; x < east; x++) d(ink, x, ground(x) - high(x) + 6, 1, high(x) - gap - 6)
  // Long canes that set out for the light, thought better of it and took root again.
  const canes = (first, last) => {
    for (let n = first; n < last; n++) {
      const from = west + 4 + speck(n, 11) * (wide - 8)
      const to = Math.max(
        west + 3,
        Math.min(east - 3, from + (speck(n, 12) > 0.5 ? 1 : -1) * (46 + 40 * speck(n, 13))),
      )
      const rise = Math.min(high((from + to) / 2) + 5, 38 + 74 * speck(n, 14))
      const steps = 70
      const at = (i) => {
        const u = i / steps
        const x = from + (to - from) * u
        return [R(x), R(ground(x) - gap + 1 - rise * 4 * u * (1 - u) * (0.86 + 0.14 * S(u * 9 + n)))]
      }
      for (let i = 0; i <= steps; i++) d(ink, at(i)[0] - 1, at(i)[1] - 1, 4, 4)
      for (let i = 0; i <= steps; i++) {
        const [x, y] = at(i)
        d(cane, x, y, 2, 2)
        d(bright, x, y)
        if (i % 7 !== 3) continue
        const side = i % 2 ? -2 : 3
        d(ink, x + side - 1, y - 3, 3, 4)
        d(thorn, x + side, y - 2, 1, 2)
      }
    }
  }
  canes(0, 7)
  // Leaves in tufts, the upper ones over the lower ones and lighter.
  const tufts = []
  for (let n = 0; n < 150; n++) {
    const x = west + 5 + speck(n, 1) * (wide - 10)
    const up = gap + 6 + speck(n, 2) * (high(x) - gap - 9)
    tufts.push({ x: R(x), y: R(ground(x) - up), up, r: 5 + R(speck(n, 3) * 5), n })
  }
  tufts.sort((a, b) => a.up - b.up)
  for (const { x, y, up, r, n } of tufts) {
    const light = up / high(x) + speck(n, 5) * 0.35 - share(x) * 0.12
    const [a, b, c] =
      light > 0.85 ? [green, leaf, lit] : light > 0.42 ? [dark, green, leaf] : [night, dark, green]
    disk(ink, x, y, r + 1)
    disk(a, x, y, r)
    disk(b, x - 1, y - 1, r - 2)
    // Ragged at its edge, like everything with thorns.
    for (let k = 0; k < 9; k++) {
      const turn = (k / 9) * 6.28 + speck(n, k, 3)
      const u = x + R(Math.cos(turn) * (r + 1))
      const v = y + R(S(turn) * (r + 1))
      d(ink, u - 1, v - 1, 4, 4)
      d(v < y ? b : a, u, v, 2, 2)
    }
    for (let k = 0; k < 7; k++) {
      const u = x - r + R(speck(n, k, 1) * 2 * r)
      const v = y - r + R(speck(n, k, 2) * r)
      d(c, u, v, 2, 1)
      d(ink, u, v + 1, 1, 1)
    }
  }
  canes(7, 14)
  for (let n = 0; n < 34; n++) {
    const x = R(west + 8 + speck(n, 21) * (wide - 16))
    const y = R(ground(x) - gap - 8 - speck(n, 22) * (high(x) - gap - 14))
    d(ink, x - 1, y - 1, 5, 5)
    d(n % 3 ? '#5c3474' : '#a83e55', x, y, 3, 3)
    d(n % 3 ? '#a77cc4' : '#f08a7a', x, y)
  }
  return image
}
let image = null

// How far the goat has got. What is left has the marks of its teeth.
const eaten = (u) => (u ? 12 + u * (wide + 6) : 0)
/** Where it stands for that: always with its nose in what is next. */
export const front = (u) => west + eaten(u)

// ---- what comes after

const bloom = still(130, 26, ({ ctx, d }) => {
  ctx.translate(65 - R(middle), 26 - low)
  for (let n = 0; n < 30; n++) {
    const x = R(left - 4 + ((n + speck(n, 31)) / 30) * (right - left + 8))
    const y = ground(x) + 1
    const h = 4 + R(speck(n, 32) * 9)
    d(ink, x - 1, y - h, 3, h)
    d(green, x, y - h, 1, h)
    d(leaf, x + 1, y - R(h * 0.5), 2, 1)
    d(leaf, x - 2, y - R(h * 0.3), 2, 1)
    const tone = ['#ffffff', '#ffcc87', '#f0776a', '#c9a6ff'][n % 4]
    d(ink, x - 2, y - h - 2, 5, 4)
    d(tone, x - 1, y - h - 2, 3, 3)
    d(tone, x - 2, y - h - 1, 5, 1)
    d(n % 4 === 1 ? '#a45658' : '#ffcc87', x, y - h - 1)
  }
  // Two stumps it had no more room for.
  for (const x of [left + 21, right - 26]) {
    d(ink, x - 1, ground(x) - 7, 5, 8)
    d(cane, x, ground(x) - 6, 3, 7)
    d(bright, x, ground(x) - 6, 3)
  }
})

// ---- the birds

const birds = [
  [-1226, 0],
  [-1201, 1],
  [-1178, 2],
]
function bird({ d }, x, y, way, sings) {
  d(ink, x - 3, y - 5, 7, 6)
  d(ink, x + way * 2 - 2, y - 7, 5, 4)
  d('#bf7161', x - 2, y - 4, 5, 4)
  d('#ffcc87', x - 1, y - 2, 3, 2)
  d('#bf7161', x + way * 2 - 1, y - 6, 3, 3)
  d(ink, x + way * 2 + (way > 0 ? 0 : 0), y - 5)
  d('#ffdd87', x + way * (sings ? 5 : 4), y - 5, sings ? 2 : 1, 1)
  d(ink, x - way * 5, y - 3, 3, 2)
}

export const brambles = block({
  id: 'brambles',
  tall: 114,
  lasts,
  start(it) {
    it.still = false
    it.sung = 0
  },
  step(it, w) {
    if (it.since !== null) return
    // They sing for whoever does not come too near.
    it.still = Math.abs(w.hero.x - middle) < 150
    if (it.still || w.ticks % 130 || w.hour?.() > 21) return
    it.sung = w.time
    w.noise('bird', middle, it.y - 100)
  },
  opens(it, w) {
    if (w.ticks % 8) return
    const x = front(it.since / lasts)
    w.puff({
      x,
      y: ground(x) - 14 - (w.ticks % 5) * 14,
      vy: -14,
      spread: 24,
      count: 3,
      colors: [green, leaf, cane],
    })
  },
  paint(it, b, w, t, u) {
    const { ctx } = b
    if (it.since === Infinity) return bloom(ctx, middle, low)
    if (u > 0.4) {
      const open = R(u * 130)
      ctx.save()
      ctx.beginPath()
      ctx.rect(west, top, open - 12, tall)
      ctx.clip()
      bloom(ctx, middle, low)
      ctx.restore()
    }
    image ??= draw()
    if (!u) ctx.drawImage(image, west, top)
    else
      for (let v = 0; v < tall; v += 5) {
        // Goats eat as high as they can reach, and what hangs above comes down by itself a little later.
        const bite = R(eaten(u) + speck(v, R(u * 14)) * 7 - Math.max(0, tall - 40 - v) * 0.13)
        if (bite >= wide) continue
        const from = Math.max(0, bite)
        ctx.drawImage(image, from, v, wide - from, 5, west + from, top + v, wide - from, 5)
      }
    if (u) return
    for (const [x, n] of birds) {
      const sings = !it.still && (w.time - it.sung + n * 0.3) % 2 < 0.5
      const hop = sings && !w.reduced ? 1 : 0
      bird(
        b,
        x,
        R(ground(x) - high(x) + 7) - hop,
        it.still ? Math.sign(w.hero.x - x) || 1 : n % 2 ? 1 : -1,
        sings,
      )
    }
  },
})
