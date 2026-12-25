import { alongOf, seen } from '../../kit/behind/stage.js'
import { smooth } from '../../kit/behind/marks.js'
import { toward } from '../../kit/numbers.js'
import { levelOf } from '../parts/house.js'

// Seven bathers in striped caps swim through the far nave in one line, stroke for stroke. As soon as she stands
// and looks they go under, one after another. The seventh is larger than the others and wears no cap.
const R = Math.round
const many = 7
const [apart, pace, beat] = [46, 27, 2.6]
const [bay, thick] = [256, 40]
const c = {
  ink: '#0a1a2c',
  skin: '#9fb0a8',
  cap: '#b8505c',
  stripe: '#d9c7a4',
  newt: '#35707a',
  wake: '#7fc4c8',
}

// A head, row by row, and only as much of it as is over the water.
function head(d, x, y, r, level, last) {
  for (let v = -r; v <= r; v++) {
    if (y + v >= level) break
    const half = Math.round(Math.sqrt(Math.max(0, r * r - v * v)) * (last ? 1.25 : 1))
    d(c.ink, x - half - 1, y + v, 2 * half + 3, 1)
    d(
      last ? c.newt : v < -1 ? ((v + r) % 4 < 2 ? c.cap : c.stripe) : c.skin,
      x - half,
      y + v,
      2 * half + 1,
      1,
    )
  }
  if (!last) return
  // It has its eyes on top, and they shine.
  for (const k of [-9, 6])
    if (y - r - 1 < level) {
      d(c.ink, x + k - 1, y - r - 2, 6, 5)
      d('#ffcc87', x + k, y - r - 1, 4, 3)
      d(c.ink, x + k + 1, y - r, 2, 1)
    }
}

export const swimmers = (options) => ({
  act: {
    name: 'swimmers',
    large: true,
    passes: true,
    fade: 1.6,
    lasts: 12,
    begin(it, w) {
      // With less water than that there is nothing to swim in.
      if (it.land.kept.n < 2) it.over = true
      it.x = alongOf(it, w) * it.layer.rate - 350
      it.under = Array(many).fill(0)
      it.watched = it.stood = 0
    },
    hold(it, w) {
      it.x = alongOf(it, w) * it.layer.rate + 120
    },
    step(it, w, dt) {
      // They have to be seen first.
      const near = seen(it, w).x > 20
      it.stood = near && Math.abs(w.hero.vx) + Math.abs(w.hero.vy) < 8 ? it.stood + dt : 0
      it.watched = toward(it.watched, it.stood > 0.8 ? many : 0, dt * 1.1)
      it.under = it.under.map((now, n) => toward(now, it.watched > n ? 1 : 0, dt * 1.5))
      // Under water they go on.
      it.x += pace * dt
      if (seen(it, w).x - many * apart > 360 || it.land.kept.n < 2) it.over = true
    },
    paint(it, { d }, s) {
      const level = R(levelOf(it.land, 'n') - s.dy)
      for (let n = 0; n < many; n++) {
        const down = smooth(it.under[n])
        const x = R(it.x - n * apart)
        const last = n === many - 1
        const u = (s.t / beat) % 1
        const r = last ? 10 : 7
        const at = level - r + 3 + R(1.6 * Math.sin(u * 6.28)) + R(down * 22)
        head(d, x, at, r, level, last)
        // One arm comes over, for all of them at the same moment.
        if (u < 0.5 && down < 0.3) {
          const a = u * 2 * Math.PI
          for (let k = 0.45; k <= 1; k += 0.11) {
            const [p, q] = [x + R(17 * k * Math.cos(Math.PI - a) + 5), level - R(17 * k * Math.sin(a))]
            d(c.ink, p - 1, q - 1, 5, 4)
            d(last ? c.newt : c.skin, p, q, 3, 2)
          }
        }
        // What they push before them.
        d(c.wake, x - 15, level, 30 - R(22 * down), 1)
        d(c.wake, x - 26, level + 2, 22 - R(16 * down), 1)
        if (down > 0.2 && down < 1) d('#a5f3ee', x - 6, level, 12, 1)
        if (down === 1 && (s.t * 0.7 + n * 0.37) % 1 < 0.3) d('#8fd0d4', x + 2, level - 1, 2, 2)
      }
      // The pillars of their nave stand nearer than they are.
      const [from, to] = [it.x - many * apart, it.x + 30]
      for (let x = Math.floor(from / bay) * bay; x < to; x += bay)
        s.piece(x - 3, level - 24, thick + 6, 46, x - 3, level - 24)
    },
  },
  ...options,
})
