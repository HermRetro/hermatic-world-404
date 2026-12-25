import { ink } from '../../../art/brush.js'
import { speck } from '../../kit/paint/raster.js'
import { done } from '../../kit/parts/finds/done.js'

// A rick of hay on a rock that nobody can mow. It is soft: ground that comes down here comes down through it.
const R = Math.round
const tones = ['#ffcc87', '#e6b7a4', '#c9a08f', '#a67a78']

/** How high it still stands at a place, `u` from 0 at its left end to 1. It is eaten from there. */
function high(it, u) {
  const { left } = it
  if (u < (1 - left) * 0.9) return 0
  // One steep heap, built with a fork, and what has slid down from it towards the light.
  const heap = Math.max(0, 1 - Math.abs(u - 0.4) / 0.34) ** 0.55
  const slid =
    0.3 * Math.max(0, 1 - Math.abs(u - 0.62) / 0.38) ** 0.6 + 0.16 * Math.sin(Math.PI * u) ** 0.4
  return Math.max(0, it.h * Math.max(heap, slid) * (0.45 + 0.55 * left))
}

const kind = {
  // Eating goes on while she is away.
  always: true,
  layer: -2,
  start(it, w) {
    it.left = w.kept(it) ? 0 : 1
    it.stirred = -9
    const hidden = it.land.things.filter((one) => it.hides.includes(one.name))
    Object.defineProperty(it, 'hidden', { value: hidden, configurable: true })
  },
  // Things start in their own order, so what lies under it is kept out of sight from step to step.
  step(it) {
    if (it.left) for (const one of it.hidden) one.gone = true
  },
  // She wades through it, and it rustles.
  touch(it, w, h) {
    if (!it.left || Math.abs(h.vx) < 60 || w.time - it.stirred < 0.4) return
    it.stirred = w.time
    w.noise('rustle', h.x, h.y)
    w.puff({ x: h.x, y: h.y - 14, count: 4, spread: 40, gravity: 90, colors: tones.slice(0, 3) })
  },
  /** The last of it is gone, and what it hid can be seen. */
  eaten(it, w) {
    it.left = 0
    for (const one of it.hidden) {
      one.gone = false
      w.begin(one)
    }
    done(w, it)
  },
  paint(it, b, w) {
    if (!it.left) return stubble(it, b)
    draw(it, b, 0, w)
  },
  // The front of it covers her up to the knees.
  near(it, b, w) {
    if (it.left) draw(it, b, 1, w)
  },
}

function stubble(it, { d }) {
  const x0 = R(it.x - it.w / 2)
  for (let u = 0; u < it.w; u += 5)
    if (speck(u, 3, 41) < 0.6)
      d(tones[u % 2 ? 1 : 2], x0 + u, R(it.y) - 2 - R(2 * speck(u, 4, 41)), 1, 3)
}

function draw(it, { d }, front, w) {
  const x0 = R(it.x - it.w / 2)
  const y = R(it.y)
  const part = front ? 0.24 : 1
  const wind = w.reduced ? 0 : Math.sin(w.time * 1.1)
  for (let u = 0; u < it.w; u++) {
    const tall = R(high(it, u / it.w) * part + 2 * speck(u, front, 42))
    if (tall < 3) continue
    if (!front) d(ink, x0 + u, y - tall - 1, 1, 2)
    d(tones[1], x0 + u, y - tall, 1, tall)
    d(tones[0], x0 + u, y - tall, 1, front ? 1 : 3)
    // The dark at its foot, and layer upon layer of straws that hang down on both sides.
    const foot = R(tall * (0.2 + 0.06 * Math.sin(u * 0.35)) + 3 * speck(u, front, 43))
    d(tones[2], x0 + u, y - foot, 1, foot)
    const hangs = Math.abs(u / it.w - 0.4) * 9
    for (let v = 4 + ((u * 5) % 7) + R(hangs); v < tall - 4; v += 7 + R(4 * speck(u, v, 44))) {
      const tone = speck(u, v, 45)
      if (tone < 0.62) d(tones[tone < 0.16 ? 0 : tone < 0.42 ? 2 : 3], x0 + u, y - v, 1, 3)
    }
    // Straws that stand out of it and sway.
    if (speck(u, front, 48) < 0.13) {
      const long = 4 + R(5 * speck(u, 9, 49))
      d(tones[1], x0 + u, y - tall - long + 2, 1, long)
      d(tones[0], x0 + u + R(wind), y - tall - long, 1, 2)
    }
  }
}

/** Its square is its middle. Eaten, it `sets` a signal for good and shows what it `hides`, a list of ids. */
export const rick = (options) => ({ kind, id: 'rick', era: 'now', w: 176, h: 60, hides: [], ...options })
