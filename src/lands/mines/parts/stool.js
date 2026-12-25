import { ink } from '../../../art/brush.js'
import { emit } from '../../../lighting/lights.js'
import { circle } from '../../kit/parts/finds/rings.js'
import { wood } from '../../kit/parts/rides/art.js'

// The seat in the heart, worn hollow by somebody who sat here long. Whoever sits down hears the whole mine:
// from everything in it that she has not found yet there comes a ring to the crystal's wall, one every two
// seconds, and it comes from where that thing is.
const R = Math.round
const [settles, every, far, lasts] = [0.8, 2, 56, 1.7]

const kind = {
  layer: -1,
  start(it) {
    it.next = 0
    it.turn = 0
    it.shows = null
  },
  step(it, w) {
    const h = w.hero
    const sits = h.sit > settles && Math.abs(h.x - it.x) < 14 && Math.abs(h.y - it.y) < 4 && w.meets(it)
    if (!sits) {
      it.next = w.time + 0.4
      return
    }
    if (w.time < it.next) return
    it.next = w.time + every
    const left = it.hears.filter((one) => !w.found.has(one.name))
    if (!left.length) return
    const { x, y } = left[it.turn++ % left.length]
    const [dx, dy] = [x - h.x, y - (h.y - 14)]
    const long = Math.hypot(dx, dy)
    // Far things sound low, near ones high.
    const height = 5 - Math.min(4, Math.floor(long / 420))
    it.shows = { x: h.x + (dx / long) * far, y: h.y - 14 + (dy / long) * far, at: w.time, height }
    w.noise('glass-note', it.shows.x, it.shows.y, { note: height - 1, volume: 0.6 })
  },
  paint(it, b, w) {
    if (!w.meets(it)) return
    const [x, y] = [R(it.x), R(it.y)]
    for (const u of [-7, 5]) b.line(ink, x + u, y - 1, x + R(u * 0.6), y - 9, 4)
    for (const u of [-6, 6]) b.line(wood.face, x + u, y - 1, x + R(u * 0.6), y - 9, 2)
    b.d(ink, x - 9, y - 12, 19, 5)
    b.d(wood.dark, x - 8, y - 11, 17, 3)
    b.d(wood.light, x - 8, y - 11, 4, 1)
    b.d(wood.light, x + 5, y - 11, 4, 1)
    b.d(wood.face, x - 4, y - 10, 9, 1)
  },
  near(it, b, w) {
    const age = it.shows ? w.time - it.shows.at : lasts
    if (age >= lasts) return
    const { x, y, height } = it.shows
    const u = age / lasts
    const tone = ['#b48be0', '#8f7fd8', '#7fdbe6', '#d8b0dc', '#f3bcd6'][height - 1]
    b.ctx.globalAlpha = 1 - u ** 2
    // It arrives small and spreads on the wall, a flat ring and a fainter one after it.
    circle(b, R(x), R(y), 3 + (w.reduced ? 8 : 15 * u), tone)
    if (u > 0.25) circle(b, R(x), R(y), 2 + (w.reduced ? 3 : 11 * (u - 0.25)), tone)
    b.ctx.globalAlpha = 1
    emit(b.ctx, x, y, 34, 0xb58bdc, 0.8 * (1 - u))
  },
}

/** `hears` is a list of `{ name, x, y }`: what it is called in the save, and where in the world it is. */
export const stool = (options) => ({ kind, w: 20, h: 12, ...options })
