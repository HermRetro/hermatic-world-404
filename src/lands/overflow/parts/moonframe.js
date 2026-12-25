import { emit } from '../../../lighting/lights.js'

// An empty frame opposite an armchair. It waits for a moon, and when that has been mended somewhere far away it
// is in here as well, and shines on what has always lain under it.
const R = Math.round
const ink = '#0e1530'
const [wide, tall] = [34, 30]

const kind = {
  layer: -1,
  start: (it) => (it.glow = 0),
  step(it, w, dt) {
    const on = w.found.has('on:' + it.waits)
    it.glow = Math.max(0, Math.min(1, it.glow + (on ? dt : -dt)))
  },
  paint(it, b, w, t) {
    const [x, y] = [R(it.x), R(it.y)]
    b.d(ink, x - wide / 2 - 3, y - tall - 3, wide + 6, tall + 6)
    b.d('#a58a97', x - wide / 2 - 2, y - tall - 2, wide + 4, tall + 4)
    b.d('#fff3d6', x - wide / 2 - 2, y - tall - 2, wide + 4, 1)
    b.d('#1b2550', x - wide / 2, y - tall, wide, tall)
    for (const [u, v] of [[5, 6], [27, 9], [9, 23], [29, 24], [21, 4]]) b.d('#6f86ad', x - wide / 2 + u, y - tall + v, 1, 1) // prettier-ignore
    if (!it.glow) return b.d('#26305c', x, y - tall / 2, 1, 1)
    const r = 9 * it.glow
    b.disk('#e4f0f5', x, y - tall / 2, R(r), R(r))
    if (it.glow > 0.8) {
      b.d('#a9bfd6', x - 4, y - tall / 2 - 3, 4, 3)
      b.d('#a9bfd6', x + 2, y - tall / 2 + 2, 3, 3)
      b.d('#c4d3e4', x - 2, y - tall / 2 + 5, 2, 1)
    }
    const breath = w.reduced ? 0 : 0.06 * Math.sin(t)
    emit(b.ctx, x, y - tall / 2, 70, '#e4f0f5', (0.7 + breath) * it.glow)
  },
}

/** `waits` is the signal, with its land, that brings the moon back. Its square is the middle of its lower edge. */
export const moonFrame = (options) => ({ kind, w: wide, h: tall, free: true, ...options })
