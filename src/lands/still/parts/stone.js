import { crouch, stature } from '../../kit/body.js'
import { wayOf } from '../../kit/keys.js'
import { size, leftOf, topOf } from '../../kit/tiles.js'
import { speck } from '../../kit/paint/raster.js'
import { inlay, sustain } from './restnote.js'
import { broken } from '../tower/times.js'

// One of the nine stones: three squares wide and one high, with its lower edges knocked off, so that it fits
// into a dent as a stopper into a bottle. As long as it is part of a wall nobody sees that.
const R = Math.round
const wide = 3 * size
// From where to where each step of its underside goes, in pixels from its upper edge, and how far in.
const steps = [
  [0, 2, 1],
  [2, 6, 6],
  [6, 11, 11],
  [11, 16, 16],
]
const [ink, dark, face, light, rim] = ['#2a2440', '#7e6258', '#b8926f', '#e6c28a', '#fff3bb']

const kind = {
  always: true,
  layer: -4,
  steps: 'stone',
  touchedBy: { fork: sustain },
  acceptsTool: (it) => it.land.kept.t > broken.workshop && it.land.kept.t < it.span[1],
  start(it) {
    ;[it.x, it.y] = it.path(it, null, 0)
  },
  box: (it) =>
    steps.map(([from, to, inset]) => ({
      left: R(it.x) - wide / 2 + inset,
      right: R(it.x) + wide / 2 - inset,
      top: R(it.y) - size + from,
      bottom: R(it.y) - size + to,
    })),
  // Over her head it stops everything, but it does not pin her down: whoever wants to go on ducks and crawls.
  push(it, w, h, input) {
    if (!h.ground || !wayOf(input) || Math.abs(h.x - R(it.x)) > wide / 2) return
    const room = h.y - R(it.y)
    if (room >= crouch && room < stature + 3) h.low = true
  },
  paint(it, b, w) {
    const [left, top] = [R(it.x) - wide / 2, R(it.y) - size]
    const walled = it.land.kept.t < broken.workshop
    for (let v = 0; v < size; v++) {
      const inset = walled ? 0 : Math.max(0, v - 1)
      b.d(v === size - 1 ? ink : v > 10 ? dark : face, left + inset, top + v, wide - 2 * inset, 1)
      b.d(ink, left + inset, top + v, 1, 1)
      b.d(ink, left + wide - 1 - inset, top + v, 1, 1)
    }
    // A seam of sunlight runs along the edge she can reach. When the
    // stones are too high, their faces catch the light instead.
    const dx = Math.abs(w.hero.x - R(it.x))
    const rise = w.hero.y - top
    if (!walled && w.hero.ground && dx > 28 && dx < 88 && rise >= 8 && rise < 55) {
      b.d(ink, left + 4, top - 2, wide - 8, 2)
      b.d(rim, left + 5, top - 1, wide - 10, 1)
    }
    b.d(rim, left, top, wide, 1)
    b.d(light, left + 1, top + 1, wide - 2, 2)
    // A split brass seam rings. The seventh branches like the bolt
    // above the roof. The little gate on the fifth belongs to the mole.
    const mid = left + wide / 2
    if (!walled) {
      const high = top + 4
      const tone = it.land.state.stuck?.it === it ? rim : dark
      if (it.n === 6) {
        b.line(ink, mid + 2, high, mid - 2, high + 4)
        b.d(ink, mid - 2, high + 4, 5, 1)
        b.line(ink, mid + 2, high + 4, mid - 2, high + 9)
        b.d('#8cc6d0', mid, high + 3, 3, 1)
      } else {
        b.d(tone, mid - 3, high + 4, 7, 2)
        for (const u of [-3, 2]) b.d(tone, mid + u, high + 1, 2, 4)
        if (it.n === 4) b.d(ink, mid - 3, high, 7, 2)
      }
      inlay(it, b, w, mid, top - 1)
    }
    // Every one is worn in its own way.
    for (let n = 0; n < 5; n++) {
      const u = 8 + speck(it.n, n, 5) * 30
      if (!walled && u > 13 && u < 30) continue
      b.d(n % 2 ? dark : light, left + u, top + 4 + speck(it.n, n, 6) * 5, 2 + speck(it.n, n, 7) * 5, 1)
    }
  },
}

let count = 0
/** `at(t)` is the column and row of its upper left corner in the land at a time. */
export const stone = ({ at, ...more }) => ({
  ...more,
  n: count++,
  kind,
  driven: true,
  blocked: 'stop',
  x: 0,
  y: 0,
  w: wide,
  h: size,
  path(it, w, t) {
    const [col, row] = at(t)
    return [leftOf(it.land.col0) + col * size + wide / 2, topOf(it.land.row0) + (row + 1) * size]
  },
})
