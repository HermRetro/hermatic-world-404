import { emit } from '../../../lighting/lights.js'
import { still } from '../../kit/paint/decor.js'

// A house that came down so long ago that the rock has closed over it. It stands in the stone beside the shaft, a
// little out of true, and one of its windows has a light. When somebody comes down the rope the curtain moves;
// when nobody has moved for a while, there is somebody at the window.
const [wide, tall] = [156, 150]
const [body, side, edge, pane] = ['#1e2850', '#19214a', '#35437a', '#111836']
const lamp = '#e8b27a'

const house = still(wide, tall, (b) => {
  const lean = (v) => Math.round((tall - v) * 0.07)
  for (let v = 0; v < 48; v++) {
    const half = Math.round(((v + 1) / 48) * 66)
    b.d(v % 7 === 6 ? pane : side, 76 + lean(v) - half, v, 2 * half, 1)
    b.d(edge, 76 + lean(v) - half, v, 2, 1)
  }
  b.d(side, 112, 4, 12, 36)
  b.d(edge, 110, 3, 16, 2)
  for (let v = 48; v < tall; v++) {
    b.d(body, 18 + lean(v), v, 76, 1)
    b.d(side, 94 + lean(v), v, 40, 1)
    b.d(edge, 18 + lean(v), v, 1, 1)
    if (v % 9 === 0) b.d(side, 24 + lean(v) + (v % 18), v, 26, 1)
  }
  for (const [u, v] of [
    [32, 62],
    [66, 62],
    [32, 100],
    [104, 74],
  ]) {
    b.d(pane, u + lean(v), v, 17, 22)
    b.d(edge, u + lean(v) - 1, v + 22, 20, 2)
    b.d(edge, u + lean(v) + 8, v, 1, 22)
  }
  b.d(pane, 68 + lean(120), 104, 17, 46)
  b.d(edge, 68 + lean(120), 103, 17, 1)
  // The rock has taken the corners of it.
  for (let n = 0; n < 44; n++) {
    const u = (n * 31) % wide
    b.disk('#131a38', u, tall - 1 + (n % 5), 5 + (n % 4), 5)
  }
})

const kind = {
  layer: -6,
  start: (it) => (it.draw = it.calm = 0),
  step(it, w, dt) {
    const h = w.hero
    const near = Math.abs(h.x - it.x) < 420 && Math.abs(h.y - it.y) < 130
    const moves = Math.hypot(h.vx, h.vy) > 30
    it.calm = near && !moves ? it.calm + dt : 0
    const goal = near && moves ? 1 : 0
    it.draw += Math.max(-dt * 0.6, Math.min(dt * 2, goal - it.draw))
  },
  paint(it, b) {
    house(b.ctx, it.x, it.y)
    const [x, y] = [Math.round(it.x) - wide / 2 + 72, Math.round(it.y) - tall + 62]
    b.d(lamp, x, y, 17, 22)
    b.d('#ffe0ad', x + 2, y + 3, 6, 9)
    // Two curtains, drawn a little when something passes.
    const cover = 3 + Math.round(6 * it.draw)
    b.d('#8a5c5f', x, y, cover, 22)
    b.d('#8a5c5f', x + 17 - cover, y, cover, 22)
    b.d('#b48f86', x + cover - 1, y, 1, 22)
    if (it.calm > 2.5) {
      b.d('#2a2140', x + 6, y + 8, 6, 6)
      b.d('#2a2140', x + 4, y + 14, 10, 8)
      if (it.calm % 6 < 5.8) b.d('#ffe0ad', x + 10, y + 10, 1, 1)
    } else b.d(edge, x + 8, y, 1, 22)
    emit(b.ctx, x + 8, y + 11, 34, lamp, 0.5 - 0.3 * it.draw)
  },
}

/** `at` is the column of its middle and the row its foot goes down to. */
export const sunken = ({ at: [col, row], ...more }) => ({
  kind,
  x: -2640 + col * 16,
  y: 2564 + row * 16,
  w: wide,
  h: tall,
  free: true,
  ...more,
})
