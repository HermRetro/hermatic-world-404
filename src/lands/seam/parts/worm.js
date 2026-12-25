import { ink, paper } from '../look/tones.js'
import { dry, wet } from './line.js'
import { onSide } from './sides.js'

// A bookworm as long as a pencil, who reads as it eats, and the moray as long as a sofa that lives in the same
// place on the other side. They have one hat between them, and both know when to lift it.
const R = Math.round
const S = Math.sin

function hat({ d }, x, y, size) {
  if (size === 1) {
    d(ink, x - 5, y - 1, 11, 2)
    d(ink, x - 3, y - 6, 7, 5)
    d('#3a2f4a', x - 2, y - 5, 5, 3)
    d('#9f514b', x - 2, y - 2, 5)
    return
  }
  d(ink, x - 12, y - 2, 25, 4)
  d('#3a2f4a', x - 11, y - 1, 23)
  d(ink, x - 8, y - 14, 17, 12)
  d('#3a2f4a', x - 7, y - 13, 15, 9)
  d('#5b4a63', x - 6, y - 13, 5, 7)
  d('#9f514b', x - 7, y - 4, 15, 2)
}

function worm(it, b, x, y, t, up) {
  const { d, disk } = b
  // Out of the book it is in, over the edge, and up.
  const sway = t ? S(t * 0.9) : 0
  for (let n = 0; n < 11; n++) {
    const [u, v] = [x + 8 - n * 1.6 + R(sway * n * 0.2), y - R(9 * S(Math.min(1, n / 9) * 1.5))]
    disk(ink, u, v, 3)
    disk(n % 3 ? '#e0a0a8' : '#c47a8c', u, v, 2)
  }
  const [hx, hy] = [x - 8 + R(sway * 2), y - 10]
  disk(ink, hx, hy, 4)
  disk('#eeb4b4', hx, hy, 3)
  const look = it.look
  for (const n of [-1, 2]) d(ink, hx + n + look, hy - 1, 1, 2)
  // Half a word is still in its mouth.
  if (t % 5 < 3.6) d(paper.light, hx + look * 3, hy + 2, 3, 2)
  hat(b, hx, hy - 3 - R(up * 7), 1)
}

function moray(it, b, x, y, t, up) {
  const { d, disk } = b
  const sway = t ? S(t * 0.7) : 0
  for (let n = 0; n < 34; n++) {
    const u = x - 28 + n * 0.8 + R(sway * n * 0.12)
    const v = y - n * 1.5
    disk(ink, u, v, 11 - n * 0.06)
    disk('#4d7a4f', u, v, 10 - n * 0.06)
    disk('#7a9c4f', u - 3, v, 6)
    if (n % 5 === 2) disk('#2f5a48', u + 4, v, 2)
  }
  const [hx, hy] = [x + 2 + R(sway * 4), y - 54]
  disk(ink, hx, hy, 14, 11)
  disk('#4d7a4f', hx, hy, 13, 10)
  disk('#7a9c4f', hx - 3, hy + 2, 9, 6)
  const way = it.look
  d(ink, hx + way * 4 - 9, hy + 4, 18, 2)
  for (const n of [-6, -1, 4]) d(paper.light, hx + way * 4 + n, hy + 4, 1, 2)
  for (const n of [-5, 4]) {
    disk(ink, hx + n + way * 3, hy - 3, 3)
    disk('#fff3bb', hx + n + way * 3, hy - 3, 2)
    d(ink, hx + n + way * 4, hy - 4, 1, 3)
  }
  hat(b, hx, hy - 9 - R(up * 16), 2)
}

const kind = {
  layer: 1,
  start(it) {
    it.look = -1
    it.since = -99
    it.met = false
  },
  step(it, w) {
    const h = w.hero
    if (Math.abs(h.x - it.x) > 6) it.look = Math.sign(h.x - it.x)
    const near = Math.abs(h.x - it.x) < 84 && Math.abs(h.y - it.y) < 130
    if (near && !it.met) {
      it.since = w.time
      w.noise('cloth', it.x, it.y, { soft: true })
    }
    // Once for everybody who comes, and again for those who have been gone.
    if (near || Math.abs(h.x - it.x) > 180) it.met = near
  },
  paint(it, b, w, time) {
    const t = w.reduced ? 0 : time
    const age = w.time - it.since
    const up = age < 1.6 ? Math.min(1, S((Math.PI * age) / 1.6) * 1.6) : 0
    /** @type {[number, number]} */
    const at = [it.x - 40, it.x + 50]
    onSide(b, it, dry, at, () => worm(it, b, R(it.x), R(it.y), t, up))
    onSide(b, it, wet, at, () => moray(it, b, R(it.x), R(it.y) + 48, t, up))
  },
}

export const reads = (options) => ({ kind, id: 'bookworm', w: 24, h: 20, free: true, ...options })
