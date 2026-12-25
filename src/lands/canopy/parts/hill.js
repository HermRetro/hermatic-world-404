import { ink } from '../../../art/brush.js'
import { size } from '../../kit/tiles.js'
import { still } from '../../kit/paint/decor.js'
import { speck } from '../../kit/paint/raster.js'
import { xOf, yOf } from '../squares.js'
import { scale } from '../look/ground.js'
import { lies, slid } from './greatbird.js'

// The half of the Hill that breathes. It looks like a hill and is walked on like one: grass and heather on a long
// back that rises and sinks by two pixels in five seconds. Under it lies a hollow, shut until the wing comes
// down (`wing`), and while she is out flying there is only the hollow.
const R = Math.round
const [first, last] = [62, 92]
const back = [
  [62, 14], [63.4, 13], [65, 12.1], [67, 11.3], [69, 10.7], [72, 10.1], [76, 9.8], [80, 10.1], [83, 10.9], [86, 11.6], [89, 12.3], [92, 13],
] // prettier-ignore

/** How high it lies there at rest, in world pixels. */
export function heightAt(x) {
  const c = (x - xOf(0)) / size
  if (c < first || c > last) return null
  const n = back.findIndex(([at]) => at >= c)
  const [[a, y0], [b, y1]] = [back[Math.max(0, n - 1)], back[Math.max(1, n)]]
  const u = (c - a) / (b - a)
  return yOf(y0 + (y1 - y0) * (u * u * (3 - 2 * u) * 0.5 + u * 0.5))
}
const breath = (w) => (w.reduced ? 0 : 1 + Math.sin((w.time * 2 * Math.PI) / 5))
// With the wing down the way into the hollow is free.
const wing = xOf(88)
const end = (it, w) => (w.on(it.land, 'wing') ? wing : xOf(last))
const columns = Array.from({ length: last - first }, (_, n) => {
  const x = xOf(first + n)
  return { left: x, right: x + size, top: R(Math.max(heightAt(x), heightAt(x + size))) + 1 }
})
const ground = yOf(13)
// The hollow under it, from the side it opens to.
const hollow = { left: xOf(81), right: xOf(91), bottom: yOf(16) }

const wide = (last - first) * size
const high = 9 * size
// Rows of moss at the end of her back that have a warm edge, if one looks.
const plumed = 84.5
/** @type {[number, string][]} */
const grass = [[1, '#e4dc92'], [4, '#b9c46a'], [9, '#8fae62'], [16, '#4d7a56'], [25, '#2c4a45']] // prettier-ignore
const body = still(wide, high, (b, w) => {
  const { d, rnd } = b
  const top = yOf(9)
  const lineAt = (u) =>
    R(heightAt(xOf(first) + u) + 1.2 * Math.sin(u * 0.19) + 0.8 * Math.sin(u * 0.47))
  for (let u = 0; u < w; u++) {
    const x = xOf(first) + u
    const y = lineAt(u)
    const c = first + u / size
    // It lies over the grass of the ground, and goes on in what the ground is made of.
    const foot = R(
      (c > 78.5 && c < 91.9 ? hollow.bottom : ground) + 35 + 3 * Math.sin(u * 0.23) + 2 * Math.sin(u * 0.6),
    )
    const wave = 1.6 * Math.sin(u * 0.24) + Math.sin(u * 0.51 + 2) + (speck(u, 1, 7) < 0.4 ? 2 : 0)
    let from = y
    for (const [deep, tone] of grass) {
      const to = Math.min(foot, R(y + deep + (deep > 1 ? wave : 0)))
      if (to > from) d(tone, u, from - top, 1, to - from)
      from = Math.max(from, to)
    }
    // As many pixels of one tone as there are, at once.
    for (let v = from; v < foot; ) {
      const tone = scale(x, v)
      let to = v + 1
      while (to < foot && scale(x, to) === tone) to++
      d(tone, u, v - top, 1, to - v)
      v = to
    }
  }
  // The moss lies in rows, and where it ends the last of them are longer and have a quill.
  for (let row = 3; row >= 0; row--)
    for (let n = 0; n < 9; n++) {
      const c = plumed + n * 0.95 + (row % 2) * 0.5
      if (c > 91.4) continue
      const u = (c - first) * size
      const y = lineAt(Math.min(w - 1, u)) - top + 7 + row * 9
      if (y + top > ground + 22) continue
      const long = 13
      for (let v = 0; v < long; v++) {
        const half = 6.5 * Math.sqrt(1 - (v / long) ** 2)
        const slant = v * 0.5
        d(v > long - 4 ? '#8d6a58' : '#23403f', u + slant - half, y + v, half * 2 + 1)
        d(['#4d7a56', '#3f6b52', '#356050', '#2c4a45'][row], u + slant - half + 1, y + v - 1, half * 2 - 1)
      }
      d(row ? '#5a7f58' : '#8fae62', u + 1, y + 2, 1, 6)
    }
  for (let n = 0; n < 60; n++) {
    const u = 8 + rnd() * (w - 16)
    const y = heightAt(xOf(first) + u) - top
    const tall = 3 + rnd() * 5
    d(rnd() < 0.6 ? '#4d7a56' : '#8fae62', u, y - tall, 1, tall)
    if (rnd() < 0.35) d(rnd() < 0.6 ? '#c98a9a' : '#ffe59a', u, y - tall - 1, 2, 2)
  }
}) // prettier-ignore

// Once it has come down the wing lies as a slope between the meadow and the hollow. Each feather is as long as she.
const slope = { left: wing, right: xOf(91), top: ground, bottom: yOf(16) }
const slopeAt = (x) =>
  slope.bottom - ((x - slope.left) / (slope.right - slope.left)) * (slope.bottom - slope.top)
const feathers = still(120, 96, (b, w, h) => {
  // Under the green ones from outside they are the colour of a finch, light at the edges.
  const tones = [
    ['#23403f', '#3a6350', '#8fae62'],
    ['#4a2f45', '#7a4b52', '#c98a68'],
    ['#5a3b4d', '#a3705c', '#f3c98f'],
  ]
  // `px` along the slope from below; each hangs over the one before it and ends where the ground is.
  for (let n = 0; n < 9; n++) {
    const px = 2 + n * 6.6
    const [edge, face, light] = tones[n > 6 ? 0 : 1 + (n % 2)]
    const [x, y] = [36 + px, h - 6 - px]
    const long = Math.min(46, px * 1.02 + 9)
    for (let v = 0; v <= long; v++) {
      const half = 6.4 * Math.sqrt(1 - (v / (long + 1)) ** 4) * Math.min(1, 0.5 + v / 16)
      const at = x - v * 0.34
      b.d(ink, at - half - 1, y + v - 2, half * 2 + 3)
      b.d(edge, at - half, y + v - 2, half * 2 + 1)
      b.d(face, at - half + 1, y + v - 2, half * 2 - 1)
      b.d(light, at - half, y + v - 2, 1 + (v % 5 === 0 ? 3 : 0))
      b.d(light, at, y + v - 2, 1)
    }
  }
})

// The meadow comes off her back in one piece and is gone in the grass around it.
function slides(it, { ctx }, down) {
  ctx.save()
  ctx.beginPath()
  ctx.rect(xOf(first) - 8, yOf(6), wide + 16, ground + 10 - yOf(6))
  ctx.clip()
  body(ctx, it.x, yOf(9) + high + R(down * 64))
  ctx.restore()
}

const kind = {
  layer: -1,
  floorAt: { kind: 'moss' },
  floor(it, x, w) {
    if (!lies(it.land)) return null
    if (end(it, w) === wing && x >= slope.left && x <= slope.right) return slopeAt(x)
    const y = x < end(it, w) ? heightAt(x) : null
    return y === null ? null : y - breath(w)
  },
  // Whole underneath, a little below the line she walks on, so that nobody sinks into a hill.
  box(it, w) {
    if (!lies(it.land)) return null
    return columns
      .filter((one) => one.top < ground && one.right <= end(it, w))
      .map((one) => {
        const over = one.left >= hollow.left && one.right <= hollow.right
        return { ...one, bottom: over && one.left >= wing ? hollow.bottom : ground }
      })
  },
  // The chick has heard her.
  landed(it, w, body, speed) {
    if (body !== w.hero || speed < 180 || !(it.land.kept.egg >= 4) || w.time - it.peeped < 2) return
    it.peeped = w.time
    w.noise('bird', hollow.left + 40, ground, { size: 0.7, volume: 0.6 })
  },
  start(it) {
    it.peeped = -9
  },
  paint(it, b, w) {
    const down = slid(it.land, w)
    if (down > 0 && down < 1) return slides(it, b, down)
    if (!lies(it.land)) return
    const right = end(it, w)
    b.ctx.save()
    b.ctx.beginPath()
    const open = right === wing
    const whole = open ? hollow.left : right
    b.ctx.rect(xOf(first) - 8, yOf(6), whole - xOf(first) + 8, 13 * size)
    if (open) b.ctx.rect(whole, yOf(6), right - whole, ground - yOf(6))
    b.ctx.clip()
    body(b.ctx, it.x, yOf(9) + high - R(breath(w)))
    b.ctx.restore()
    if (!open) return
    // Down hangs over the way in, and the hollow is no box.
    for (let y = ground; y < hollow.bottom; y++)
      b.d('#2d2140', hollow.left, y, 5 + 3 * Math.sin(y * 0.21) + 2 * Math.sin(y * 0.67))
    for (let x = hollow.left; x < wing; x++)
      b.d(
        x % 7 < 4 ? '#47304c' : '#5a3b4d',
        x,
        ground - R(breath(w)),
        1,
        4 + 3 * Math.sin(x * 0.16) + (x % 5),
      )
    feathers(b.ctx, (slope.left + slope.right) / 2, slope.bottom + 6)
  },
}

export const hill = () => ({
  kind,
  id: 'hill',
  era: 'now',
  free: true,
  square: [first, 12],
  dx: ((last - first - 1) * size) / 2,
  w: wide,
  h: 4 * size,
})
