import { still } from '../../kit/paint/decor.js'

// A door that is papered over, so that nobody sees it: it is one piece with the wall until the piece that was
// missing is back. Behind it stand the paints of the shop, and what is left of them.
const R = Math.round
const ink = '#17101c'
const [wide, tall] = [48, 48]
const opens = 1.3

const inside = still(wide, tall, ({ d }) => {
  d(ink, 0, 0, wide, tall)
  d('#2b1c27', 2, 2, wide - 4, tall - 2)
  for (let u = 2; u < wide - 2; u += 11) d('#37242c', u, 2, 1, tall - 2)
  const pots = ['#9f514b', '#4fa088', '#35507c', '#efa855', '#c57351', '#8fb0d8', '#2f6d63', '#bf7161']
  for (const [row, y] of [15, 31, 47].entries()) {
    d(ink, 2, y, wide - 4, 1)
    d('#a8624a', 2, y - 1, wide - 4, 1)
    for (let n = 0; n < 4; n++) {
      const x = 4 + n * 11
      const full = row === 2 && (n === 1 || n === 2)
      d(ink, x, y - 10, 9, 9)
      d('#8f8ba4', x + 1, y - 9, 7, 8)
      d('#d5e4f0', x + 1, y - 9, 1, 8)
      if (full) {
        // The two that nobody ever asks for.
        const tone = n === 1 ? '#fff6dc' : '#17101c'
        d(tone, x + 1, y - 9, 7, 2)
        d(tone, x + 5, y - 9, 2, 6)
      } else {
        d('#23202c', x + 2, y - 9, 5, 2)
        d(pots[(row * 4 + n) % pots.length], x + 3, y - 5, 3, 2)
      }
    }
  }
})

const kind = {
  layer: -5,
  reach: 10,
  first: () => -14,
  start(it, w) {
    it.open = w.on(it.land, 'cupboard') ? 1 : 0
    it.rung = 0
  },
  prompt: (it) => (it.open === 1 ? 'Tap' : null),
  use(it, w) {
    // Empty pots ring, and each a little higher. The last two do not.
    const n = it.rung++ % 12
    if (n > 9) w.noise('muffled', it.x, it.y)
    else w.play(it, n % 5, { name: 'glass-tap', sound: 'glass-tap', up: 20, range: 160 })
    return 'operate'
  },
  step(it, w, dt) {
    if (it.open === 1 || !w.on(it.land, 'cupboard')) return
    if (!it.open) w.noise('door', it.x, it.y)
    it.open = Math.min(1, it.open + dt / opens)
  },
  paint(it, b) {
    if (!it.open) return
    const [x, y] = [R(it.x), R(it.y)]
    inside(b.ctx, x, y)
    // The leaf swings out to the left; seen from the side only its edge is left of it.
    const u = R(wide * Math.cos((it.open * Math.PI) / 2) ** 1.5)
    const left = x - (wide >> 1)
    if (u > 2) {
      b.d('#1c2e33', left, y - tall, u, tall)
      for (let k = 6; k < u; k += 10) b.d('#3d5a52', left + k, y - tall + 6, 2, tall - 12)
      b.d('#ed965b', left + u - 1, y - tall, 1, tall)
    }
    b.d(ink, left - 5, y - tall - 1, 5, tall + 1)
    b.d('#a8624a', left - 4, y - tall, 3, tall)
    b.d('#ed965b', left - 4, y - tall, 1, tall)
  },
}

export const cupboard = (options) => ({ kind, w: wide, h: tall, free: true, ...options })
