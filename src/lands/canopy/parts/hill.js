import { ink } from '../../../art/brush.js'
import { size } from '../../kit/tiles.js'
import { still } from '../../kit/paint/decor.js'
import { speck } from '../../kit/paint/raster.js'
import { xOf, yOf } from '../squares.js'

// The half of the Hill that breathes. It looks like a hill and is walked on like one: grass and heather on a long
// back that rises and sinks by two pixels in five seconds. Under it lies a hollow, shut until the wing comes
// down (`wing`), and once she has flown (`flown`) there is only the hollow.
const R = Math.round
const [first, last] = [62, 92]
const back = [
  [62, 13], [63.5, 12.2], [66, 11.6], [69, 10.7], [72, 10.1], [76, 9.8], [80, 10.1], [83, 10.9], [86, 11.6], [89, 12.3], [92, 13],
] // prettier-ignore

/** How high it lies there at rest, in world pixels. */
function heightAt(x) {
  const c = (x - xOf(0)) / size
  if (c < first || c > last) return null
  const n = back.findIndex(([at]) => at >= c)
  const [[a, y0], [b, y1]] = [back[Math.max(0, n - 1)], back[Math.max(1, n)]]
  const u = (c - a) / (b - a)
  return yOf(y0 + (y1 - y0) * (u * u * (3 - 2 * u) * 0.5 + u * 0.5))
}
const breath = (w) => (w.reduced ? 0 : 1 + Math.sin((w.time * 2 * Math.PI) / 5))
const lies = (it, w) => !w.on(it.land, 'flown')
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
const high = 7 * size
const body = still(wide, high, (b, w) => {
  const { d, rnd } = b
  const top = yOf(9)
  for (let u = 0; u < w; u++) {
    const x = xOf(first) + u
    const y = R(heightAt(x) + 1.2 * Math.sin(u * 0.19) + 0.8 * Math.sin(u * 0.47)) - top
    const c = first + u / size
    const foot = (c > 80.6 && c < 91 ? hollow.bottom : ground + 5) - top
    const wave = 2 * Math.sin(u * 0.11) + 1.5 * Math.sin(u * 0.31)
    d('#2c4a45', u, y, 1, foot - y)
    d('#4d7a56', u, y, 1, Math.min(foot - y, 17 + wave))
    d('#8fae62', u, y, 1, Math.min(foot - y, 9 + wave))
    d('#b9c46a', u, y, 1, Math.min(foot - y, 4 + (speck(u >> 1, 1, 7) < 0.4 ? 2 : 0)))
    d('#e4dc92', u, y, 1, 1)
  }
  // Moss lies on it in rows. One could take the last of them for feathers.
  for (let row = 0; row < 7; row++)
    for (let n = 0; n < 34; n++) {
      const u = n * 15 + (row % 2) * 7 - 4
      const x = xOf(first) + u
      const line = heightAt(Math.max(xOf(first), Math.min(xOf(last), x)))
      const v = line - top + 16 + row * 11
      const c = first + u / size
      if (v > (c > 80.6 && c < 91 ? hollow.bottom : ground) - top - 3) continue
      const plume = c > 84
      for (let i = -6; i <= 6; i++) d(plume ? '#8d6a58' : '#3a6350', u + i, v - i * i * 0.12 + 4, 1, 1)
      if (plume) d('#c98a68', u - 3, v + 1, 2, 2)
    }
  for (let n = 0; n < 60; n++) {
    const u = 8 + rnd() * (w - 16)
    const y = heightAt(xOf(first) + u) - top
    const tall = 3 + rnd() * 5
    d(rnd() < 0.6 ? '#4d7a56' : '#8fae62', u, y - tall, 1, tall)
    if (rnd() < 0.35) d(rnd() < 0.6 ? '#c98a9a' : '#ffe59a', u, y - tall - 1, 2, 2)
  }
})

const kind = {
  layer: -1,
  floorAt: { kind: 'moss' },
  floor(it, x, w) {
    const y = lies(it, w) && x < end(it, w) ? heightAt(x) : null
    return y === null ? null : y - breath(w)
  },
  // Whole underneath, a little below the line she walks on, so that nobody sinks into a hill.
  box(it, w) {
    if (!lies(it, w)) return null
    return columns
      .filter((one) => one.right <= end(it, w))
      .map((one) => {
        const over = one.left >= hollow.left && one.right <= hollow.right
        return { ...one, bottom: over && one.left >= wing ? hollow.bottom : ground }
      })
  },
  paint(it, b, w) {
    if (!lies(it, w)) return
    const right = end(it, w)
    b.ctx.save()
    b.ctx.beginPath()
    const open = right === wing
    const whole = open ? hollow.left : right
    b.ctx.rect(xOf(first) - 8, yOf(6), whole - xOf(first) + 8, 12 * size)
    if (open) b.ctx.rect(whole, yOf(6), right - whole, ground - yOf(6))
    b.ctx.clip()
    body(b.ctx, it.x, yOf(9) + high - R(breath(w)))
    b.ctx.restore()
    if (open) return
    // A blade of something at the clean end of the moss.
    b.d(ink, xOf(91) - 2, yOf(13) - 3, 1, 6)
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
