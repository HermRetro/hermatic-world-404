import { hull } from '../../kit/behind/marks.js'

// When the ring in the cabin's window has its glass, the light of the stove goes out through it over the
// depth. It does not fall on a wall. It falls on a lid that is shut, and politely stays so.
const S = Math.sin
const [lid, half] = [46, 26]

export const eyelid = ({ from, ...options }) => ({
  act: {
    name: 'eyelid',
    start: (it) => (it.bright = 0),
    hold(it, w) {
      it.bright = w.on(it.land, 'beam') ? 1 : 0
    },
    step(it, w, dt) {
      const goal = w.on(it.land, 'beam') ? 1 : 0
      it.bright += Math.max(-dt, Math.min(dt * 0.4, goal - it.bright))
    },
    paint(it, b, s) {
      if (it.bright <= 0) return
      const { ctx, d } = b
      const { x, y } = it
      const [u, v] = [from.x - s.dx, from.y - s.dy]
      ctx.save()
      const all = ctx.globalAlpha * it.bright
      for (const [share, alpha] of [
        [1, 0.1],
        [0.62, 0.12],
      ]) {
        ctx.globalAlpha = all * alpha
        hull(b, '#ffcc87', [
          [u, v - 5],
          [u, v + 5],
          [x, y + (half + 6) * share],
          [x, y - (half + 6) * share],
        ])
      }
      ctx.globalAlpha = all
      // Folds above it, the seam with its lashes, and a crease below.
      for (let n = -lid; n <= lid; n++) {
        const k = Math.sqrt(1 - (n / (lid + 1)) ** 2)
        const breath = s.w.reduced ? 0 : Math.round(0.6 + 0.6 * S(s.t * 0.7))
        const top = y - half * k
        const seam = y + 9 * k + breath
        d('#6a5470', x + n, top, 1, seam - top)
        d('#a98488', x + n, top + 5 * k, 1, (seam - top) * 0.55)
        d('#d9b08f', x + n, top + 6 * k, 1, 2 + 5 * k)
        d('#4a3a58', x + n, top - 6, 1, 2)
        d('#1a1733', x + n, seam, 1, 2)
        if ((n + lid) % 8 === 0) d('#1a1733', x + n + Math.sign(n), seam + 2, 1, 5)
        d('#5b4866', x + n, seam + 10 * k + 3, 1, 1)
      }
      s.shine(x, y, 70, '#ffcc87', 0.8 * it.bright)
      ctx.restore()
    },
  },
  ...options,
})
