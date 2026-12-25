import { ink } from '../../../art/brush.js'
import { emit } from '../../../lighting/lights.js'
import { still } from '../../kit/paint/decor.js'
import { outlook, parallax } from '../../kit/parts/squares/hole.js'

const R = Math.round
// One and the same window, and never the same weather in it. The last one looks back.
const all = ['dusk', 'sea', 'snow', 'stars', 'room', 'eye']
const tones = {
  dusk: '#f39a66',
  sea: '#5fb7c6',
  snow: '#dbe8f6',
  stars: '#5b6cb0',
  room: '#ffb45e',
  eye: '#e9954c',
}
const [wide, tall] = [26, 24]

const frame = still(wide + 10, tall + 14, (b, w, h) => {
  for (const [u, v, a, c] of [
    [0, 0, w, 5],
    [0, h - 10, w, 5],
    [0, 0, 5, h - 5],
    [w - 5, 0, 5, h - 5],
  ]) {
    // prettier-ignore
    b.d(ink, u, v, a, c)
    b.d('#c57351', u + 1, v + 1, a - 2, c - 2)
  }
  b.d('#ffcc87', 1, 1, w - 2, 1)
  // It stands on a sill of its own, on two brackets.
  b.d(ink, 0, h - 6, w, 3)
  b.d('#9f514b', 1, h - 5, w - 2, 1)
  for (const u of [5, w - 8]) b.d(ink, u, h - 3, 3, 3)
  b.d(ink, w - 9, 12, 3, 4)
})

const kind = {
  reach: 18,
  layer: -3,
  start(it) {
    it.n = 0
    it.at = -99
  },
  prompt: () => 'Look',
  use(it, w) {
    it.n = (it.n + 1) % all.length
    it.at = w.time
    w.noise(it.n % 2 ? 'open' : 'close', it.x, it.y - 30, { soft: true })
    return 'operate'
  },
  paint(it, b, w, t) {
    const [x, y] = [R(it.x), R(it.y) - it.up]
    const left = x - (wide >> 1)
    const top = y - tall - 9
    const view = all[it.n]
    outlook(b, view, left, top, wide, tall, parallax(w, it.x), w.reduced ? 0 : t)
    // Two wings that she has just pushed open.
    const shut = w.reduced ? 0 : Math.max(0, 1 - (w.time - it.at) * 2.6)
    const half = R((wide / 2) * shut)
    b.d('#7fb6bd', left, top, half, tall)
    b.d('#7fb6bd', left + wide - half, top, half, tall)
    if (!half) b.d(ink, x, top, 1, tall)
    frame(b.ctx, x, y)
    emit(b.ctx, x, top + 12, 44, tones[view], 0.6)
  },
}

/** The one window of the Window Room, `up` pixels over its floor. Every E finds another view behind it. */
export const views = ({ up = 14, ...more } = {}) => ({ kind, up, w: 36, h: 44, ...more })
