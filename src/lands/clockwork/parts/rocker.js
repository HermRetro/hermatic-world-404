import { brush } from '../../../art/brush.js'
import { platter } from '../look/etch.js'

// The rocking horse in the attic. It carries her, it rocks for as long as somebody leans with the arrows, and it
// arrives nowhere, which is exactly what it was made for.
const R = Math.round
const ink = '#17101c'
const saddle = 27
const most = 0.24

// Drawn once upright, and then in nine leans: a picture cannot be turned everywhere the game is played.
const plate = 144
const leans = 4
const poses = new Map()
let upright = null
function drawn() {
  const plain = platter(plate)
  const dots = { fillStyle: ink, fillRect: (x, y, w, h) => plain.d(dots.fillStyle, x, y, w, h) }
  horse(brush(dots))
  return plain
}
const posed = (n) => {
  upright ??= drawn()
  if (!poses.has(n)) poses.set(n, upright.turned((most * n) / leans))
  return poses.get(n)
}

// The middle of its foot is at 0, 0.
const horse = ({ d, disk, line }) => {
  const [x, h] = [0, 0]
  // Two runners, bent like a smile.
  for (let u = -32; u <= 32; u++) {
    const v = R(((u / 32) ** 2) * 9)
    d(ink, x + u, h - 5 - v, 1, 5)
    d('#9f514b', x + u, h - 4 - v, 1, 3)
    d('#ed965b', x + u, h - 4 - v, 1, 1)
  }
  for (const [u, v] of [[-15, -20], [15, 20]]) {
    line(ink, x + u, h - 24, x + v, h - 7, 6)
    line('#d9cfc6', x + u, h - 24, x + v, h - 8, 4)
  }
  disk(ink, x, h - 27, 20, 9)
  disk('#e4dcc8', x, h - 27, 19, 8)
  disk('#fff3dc', x - 2, h - 30, 13, 3)
  for (const [u, v] of [[-10, -26], [4, -24], [11, -29], [-3, -30]]) disk('#a99fae', x + u, h + v, 2, 1)
  // Neck, head, and a mane somebody has combed.
  line(ink, x + 13, h - 32, x + 21, h - 46, 9)
  line('#e4dcc8', x + 14, h - 32, x + 21, h - 45, 7)
  d(ink, x + 17, h - 53, 17, 11)
  d('#e4dcc8', x + 18, h - 52, 15, 9)
  d('#bf7161', x + 30, h - 47, 3, 4)
  d(ink, x + 25, h - 50, 2, 2)
  d(ink, x + 19, h - 56, 4, 5)
  d('#e4dcc8', x + 20, h - 55, 2, 4)
  for (let n = 0; n < 6; n++) d('#6d3945', x + 9 + n * 2, h - 34 - n * 3, 5, 4)
  for (let n = 0; n < 5; n++) d('#6d3945', x - 22 - n, h - 32 + n * 3, 4, 4)
  d(ink, x - 9, h - 36, 18, 5)
  d('#9f514b', x - 8, h - 35, 16, 3)
  d('#ffcc87', x - 8, h - 35, 16, 1)
} // prettier-ignore

const kind = {
  layer: 0,
  grip: 1,
  steps: 'wood',
  reach: 12,
  both: true,
  first: () => -14,
  start(it) {
    it.lean = it.speed = 0
  },
  prompt: (it, w) => (w.hero.ground === it ? null : 'Push'),
  use(it, w) {
    it.speed += 1.6 * (Math.sign(it.x - w.hero.x) || 1)
    w.noise('creak', it.x, it.y)
    return 'operate'
  },
  box: (it) => ({ left: it.x - 12, right: it.x + 12, top: it.y - saddle - 8, bottom: it.y - saddle - 3, ledge: true }), // prettier-ignore
  step(it, w, dt) {
    const h = w.hero
    // She leans; it takes that for galloping.
    if (h.ground === it && Math.abs(h.vx) > 20) it.speed += Math.sign(h.vx) * dt * 5
    const before = it.lean
    it.speed += (-it.lean * 16 - it.speed * 0.7) * dt
    it.lean = Math.max(-most, Math.min(most, it.lean + it.speed * dt))
    if (Math.abs(it.lean) === most) it.speed *= -0.3
    if (before * it.lean < 0 && Math.abs(it.speed) > 0.12) w.noise('wood', it.x, it.y, { volume: 0.35 })
  },
  paint(it, b, w) {
    const n = w.reduced ? 0 : R((it.lean / most) * leans)
    b.ctx.drawImage(posed(n), R(it.x + it.lean * 20) - plate / 2, R(it.y) - plate / 2)
  },
}

export const rocker = (options) => ({ kind, w: 56, h: 40, ...options })
