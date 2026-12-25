import { ink, peach } from '../../../art/brush.js'

// A line between two posts with what somebody here wears: cut out of tracing paper, with tabs at the shoulders.
const R = Math.round
const S = Math.sin
const wide = 92
const cut = {
  shirt: [
    [0, 3, 16],
    [3, 5, 22],
    [8, 14, 12],
  ],
  sock: [
    [0, 11, 5],
    [11, 4, 9],
  ],
  apron: [
    [0, 4, 8],
    [4, 14, 16],
  ],
}
const kind = {
  layer: -2,
  start: (it) => (it.stir = 0),
  step(it, w, dt) {
    const h = w.hero
    const past = Math.abs(h.x - it.x) < wide / 2 && Math.abs(h.y - it.y) < 30 && Math.abs(h.vx) > 60
    if (past) it.stir = Math.sign(h.vx) * 6
    it.stir *= 1 - 0.9 * dt
  },
  paint(it, { d }, w) {
    const [x, y] = [R(it.x) - wide / 2, R(it.y)]
    for (const u of [0, wide]) {
      d(ink, x + u - 2, y - 46, 5, 46)
      d('#9f514b', x + u - 1, y - 45, 3, 45)
      d(peach, x + u - 1, y - 45, 1, 45)
    }
    const slack = (u) => R(6 * S((u / wide) * Math.PI))
    for (let u = 2; u < wide - 1; u++) d('#c9d4dc', x + u, y - 43 + slack(u))
    for (const [n, [what, u]] of it.what.entries()) {
      const top = y - 42 + slack(u)
      for (const [v, high, across] of cut[what])
        for (let r = v; r < v + high; r++) {
          const sway = w.reduced
            ? 0
            : R(((r * r) / 260) * (it.stir * S(w.time * 5 + n) + 1.5 * S(w.time * 0.9 + n)))
          d('#dfeeff', x + u - across / 2 + sway - 1, top + r, across + 2, 1)
          d(n % 2 ? '#4f86bd' : '#3a6dab', x + u - across / 2 + sway, top + r, across, 1)
        }
      d('#c57351', x + u - 3, top - 2, 2, 4)
      d('#c57351', x + u + 2, top - 2, 2, 4)
    }
  },
}
/** `what` a list of `['shirt', x]`, `x` pixels from the left post. */
export const washing = ({ what, ...more }) => ({ kind, what, w: wide, h: 46, ...more })
