import { cream, ink, peach } from '../../../art/brush.js'
import { done } from '../../kit/parts/finds/done.js'

// A drawing pin as large as her head. It holds the one thing in colour to the sheet. Pulled out it falls the whole
// way down into the Hall, and there it lies from then on as pins do, with its point up.
const pull = 900
const R = Math.round

function head({ d, disk }, x, y, up) {
  if (up) {
    d(ink, x - 1, y - 14, 3, 11)
    d(cream, x, y - 13, 1, 9)
    d(ink, x - 8, y - 5, 17, 5)
    d('#a85c50', x - 7, y - 4, 15, 3)
    return d(peach, x - 7, y - 4, 15, 1)
  }
  d(ink, x - 1, y - 6, 3, 9)
  d('#c9d4dc', x, y - 5, 1, 7)
  disk(ink, x, y - 11, 8, 6)
  disk('#a85c50', x, y - 11, 7, 5)
  disk('#ed965b', x - 1, y - 12, 5, 3)
  d(cream, x - 4, y - 14, 4, 1)
}

const kind = {
  always: true,
  layer: 3,
  // The whole length of the square it holds, so nobody looks for it on top.
  reach: 34,
  first: () => 60,
  touchedBy: { bobbin: true },
  mark: (it) => (it.out ? null : 'left'),
  start(it, w) {
    it.out = w.kept(it)
    it.vx = it.vy = 0
    it.lies = it.out
    it.tug = -9
    if (!it.out) return
    w.set(it.land, it.sets, true, true)
    it.x = it.homeX + it.falls
    it.y = it.homeY + it.deep
  },
  prompt: (it) => (it.out ? null : 'Pull'),
  use(it, w) {
    it.out = true
    it.vy = -230
    done(w, it)
    w.noise('snap', it.x, it.y)
    return 'operate'
  },
  step(it, w, dt) {
    if (!it.out || it.lies) return
    it.vy = Math.min(520, it.vy + pull * dt)
    const goal = it.homeX + it.falls
    it.x += Math.sign(goal - it.x) * Math.min(70 * dt, Math.abs(goal - it.x))
    it.y += it.vy * dt
    if (it.y < it.homeY + it.deep) return
    it.y = it.homeY + it.deep
    it.lies = true
    w.call('clank', it.x, it.y, it, 700)
    w.puff({ x: it.x, y: it.y - 2, vy: -30, wide: 8, count: 8, colors: ['#6fa4d8', '#dfeeff'] })
  },
  paint(it, b, w) {
    head(b, R(it.x), R(it.y), it.lies || (it.out && !w.reduced && Math.floor(w.time * 5) % 2 === 0))
  },
}

/** `falls` pixels to the side and `deep` down until it lies, `sets` the signal it held back. */
export const pin = (options) => ({ kind, w: 16, h: 14, free: true, ...options })
