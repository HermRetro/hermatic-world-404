import { leftOf, topOf } from '../../kit/tiles.js'
import { speck } from '../../kit/paint/raster.js'
import { end } from '../tower/times.js'

// The oldest clock here: sand that runs from the Glass through its neck into the porch. All of it is where T says.
// When she stands every grain hangs, and when she sits it runs up again. It carries nobody and hides nobody.
const R = Math.round
const mod = (n, m) => ((n % m) + m) % m
const [body, dark, light, rim] = ['#c99e78', '#a98068', '#e9c98f', '#fff3bb']
const speed = 190
const past = (land) => Math.max(0, Math.min(1, land.kept.t / end))

// ---- a thread of it that falls

const every = 14
const thread = {
  layer: -2,
  paint(it, b, w) {
    const { kept } = it.land
    const h = w.hero
    let { foot } = it
    // On her head it parts and runs down to both sides.
    const over = Math.abs(h.x - it.x) < 9 && h.y > it.head && h.y - 40 < it.foot && h.y - 40 > it.head
    if (over) foot = R(h.y) - 40
    const { t } = kept
    // At the very end there is nothing left to fall.
    const much = Math.min(1, (end - t) / 1.5)
    if (much <= 0) return
    for (let u = 0; u < 3; u++) {
      const slide = t * speed * (0.9 + 0.1 * u)
      const first = Math.floor((it.head - slide) / every)
      for (let n = first; n * every + slide < foot; n++) {
        if (speck(n, u, 31) > 0.75 * much) continue
        const y = R(n * every + slide)
        const [from, to] = [Math.max(it.head, y), Math.min(foot, y + 4 + R(9 * speck(n, u, 32)))]
        if (to > from) b.d(speck(n, u, 33) > 0.6 ? rim : light, R(it.x) - 1 + u, from, 1, to - from)
      }
    }
    if (over && !w.reduced)
      for (let n = 0; n < 6; n++) {
        const age = mod(t * 2.4 + n / 6, 1)
        const x = it.x + (n % 2 ? 1 : -1) * (4 + 9 * age)
        b.d(light, R(x), foot + R(26 * age * age), 1, 2)
      }
  },
}

/** Falls in the middle of a column of the land from the upper line of one row to that of another. */
export const trickle = ({ col, from, to }) => ({
  kind: {
    ...thread,
    start(it) {
      it.x = leftOf(it.land.col0 + col) + 8
      it.head = topOf(it.land.row0 + from)
      it.foot = it.y = topOf(it.land.row0 + to)
      it.h = it.foot - it.head
    },
  },
  free: true,
  x: 0,
  y: 0,
  w: 8,
})

// ---- where it lies

function pile(it, b, x, y, high) {
  if (high < 1) return
  b.d(body, x, y - high, 2, high)
  b.d(light, x, y - high, 2, 1)
  if (high > 4) b.d(dark, x, y - 2, 2, 2)
  if (speck(x, 1, 34) > 0.8) b.d(rim, x, y - high, 2, 1)
}

/** The height of the floor from one column to another, looked up once. */
function floorOf(it, w, from, to, row) {
  const { land } = it
  const list = []
  const top = topOf(land.row0 + row)
  for (let x = leftOf(land.col0 + from); x < leftOf(land.col0 + to); x += 2) {
    let y = top
    while (y < top + 96 && !w.plane.filled(x, y, y + 1)) y++
    if (y < top + 96) list.push([x, y])
  }
  return list
}

const [most, wide] = [15, 96]
const upper = {
  layer: 3,
  start(it, w) {
    it.floor = floorOf(it, w, 120, 144, 46)
  },
  // Before her: she wades in it up to her ankles.
  near(it, b) {
    const much = 1 - past(it.land)
    const [[from], [to]] = [it.floor[0], it.floor.at(-1)]
    for (const [x, y] of it.floor) {
      const far = Math.abs(x - it.x)
      if (far < 24) continue
      // It sinks in the middle first, as in every glass, and runs out thin at the walls.
      const thin = Math.min(1, (x - from) / 40, (to + 2 - x) / 40)
      const high = Math.min(most * Math.min(1, (far - 16) / wide) * 1.2, most) * much * thin
      pile(it, b, x, y, R(high + (high > 2 ? Math.sin(x * 0.09) : 0)))
    }
  },
}
const lower = {
  layer: -2,
  paint(it, b, w) {
    const high = 13 * past(it.land)
    for (let x = R(it.x) - 44; x < it.x + 44; x += 2) {
      const u = Math.abs(x - it.x) / 44
      if (w.plane.filled(x, it.y - 6, it.y - 4)) continue
      pile(it, b, x, R(it.y), R(high * (1 - u * u) ** 1.4))
    }
  },
}

/** What is still in the Glass, and what has come down already. Both stand under the neck. */
export const lies = { above: { kind: upper, w: 400, h: 40 }, below: { kind: lower, w: 90, h: 14 } }
