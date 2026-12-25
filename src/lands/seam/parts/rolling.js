import { emit } from '../../../lighting/lights.js'
import { mousePoses } from '../../kit/parts/creatures/mouse.js'
import { ring } from '../../kit/parts/finds/rings.js'
import { still } from '../../kit/paint/decor.js'
import { act } from '../../stance.js'
import { ink, paper, spines, wood } from '../look/tones.js'
import { dry } from './line.js'
import { onSide } from './sides.js'

// Two shelves on rails, shut. Something shuffles behind them when she does. Leaning on them does not help; it is
// the one who sits down and keeps quiet for whom they part. A mouse reads there, and holds up one finger.
const R = Math.round
const half = 26
const high = 62
const gap = 34

const shelf = still(half, high, ({ d }, w, h) => {
  d(ink, 0, 0, w, h - 3)
  d(wood.shade, 1, 1, w - 2, h - 5)
  d(wood.light, 1, 1, w - 2)
  for (let v = 0; v < 4; v++) {
    const y = 4 + v * 13
    d(wood.dark, 3, y, w - 6, 11)
    for (let u = 4, n = v * 3; u < w - 6; n++) {
      const wide = 2 + ((n * 5) % 3)
      const tall = 7 + ((n * 3) % 4)
      d(spines[n % spines.length], u, y + 11 - tall, wide, tall)
      d(wood.rim, u, y + 13 - tall, wide)
      u += wide + (n % 4 === 3 ? 2 : 0)
    }
    d(wood.light, 3, y + 11, w - 6)
  }
  for (const u of [5, w - 6]) {
    d(ink, u - 3, h - 5, 6, 5)
    d(wood.gold, u - 1, h - 4, 3, 3)
  }
})

const kind = {
  layer: 0,
  start(it) {
    it.part = it.lean = it.calm = it.shuffles = it.side = 0
    it.known = false
  },
  step(it, w, dt) {
    const h = w.hero
    const near = Math.abs(h.x - it.x) < 46 && Math.abs(h.y - it.y) < 12
    const away = Math.abs(h.x - it.x) > 130 || Math.abs(h.y - it.y) > 60
    it.lean = Math.max(0, it.lean - dt * 1.6)
    // One step here, one step there.
    const walks = near && !h.sit && Math.abs(h.vx) > 20
    if (walks && it.part === 0) {
      it.shuffles += dt
      if (it.shuffles > 0.7) {
        it.shuffles = 0
        it.jolt = w.time
        w.noise('cloth', it.x, it.y - 6, { soft: true })
      }
    }
    if (near && h.sit > 0.5) {
      it.calm += dt
      // They part beside her and not behind her back.
      if (it.part === 0) it.side = h.x > it.x ? -20 : 20
    } else if (away || (near && walks && it.part < 1)) it.calm = 0
    const goal = it.calm > 1.4 ? 1 : 0
    if (goal && it.part === 0) w.noise('slide', it.x, it.y - 20, { soft: true })
    it.part += Math.max(-1.6 * dt, Math.min(0.9 * dt, goal - it.part))
    if (it.part < 1 || it.known) return
    it.known = true
    if (w.found.has('seam/shelfmouse')) return
    w.found.add('seam/shelfmouse')
    w.event ??= 'found'
    ring(w, it.land, it.x, it.y - 8, { to: 20 })
  },
  prompt: (it) => (it.part > 0 ? null : 'Lean'),
  use(it, w, h) {
    it.lean = 1
    it.jolt = w.time
    act(h, 'tilt')
    w.noise('creak', it.x, it.y - 30)
    w.puff({
      x: it.x,
      y: it.y - high,
      vy: 6,
      spread: 20,
      wide: 24,
      count: 8,
      gravity: 30,
      colors: ['#e8cf98', '#a08263'],
    })
    return 'operate'
  },
  paint(it, b, w, time) {
    const t = w.reduced ? 0 : time
    onSide(b, it, dry, [it.x - 70, it.x + 70], () => {
      const { ctx, d } = b
      const y = R(it.y)
      const x = R(it.x + it.side * it.part)
      const off = R((it.part * gap) / 2)
      const lean = R(2 * it.lean * Math.sin(it.lean * 9))
      const jolt = !w.reduced && w.time - (it.jolt ?? -9) < 0.12 ? 1 : 0
      d(ink, R(it.x) - 60, y - 1, 120)
      d(wood.gold, R(it.x) - 60, y - 2, 120)
      if (off > 0) {
        d('#1c1526', x - off, y - high + 4, 2 * off, high - 6)
        emit(ctx, x, y - 14, 30, 0xffcc87, 0.8 * it.part)
        reader(it, b, w, x, y - 2, t)
      }
      shelf(ctx, x - half / 2 - off + lean, y)
      shelf(ctx, x + half / 2 + off + lean + jolt, y)
    })
  },
}

/** On a matchbox, with a book as large as itself and a candle end. */
function reader(it, b, w, x, y, t) {
  const { d } = b
  d(ink, x - 9, y - 7, 15, 7)
  d('#4d6a5c', x - 8, y - 6, 13, 5)
  d(ink, x + 8, y - 5, 4, 5)
  d(paper.light, x + 9, y - 5, 2, 5)
  d('#ff994c', x + 9, y - 8 - (t ? Math.floor(t * 5) % 2 : 0), 2, 3)
  const h = w.hero
  const hush = it.part > 0.8 && (h.sit < 0.3 || Math.abs(h.vx) > 10 || w.time - (it.shown ?? -9) < 1.4)
  if (it.part > 0.8 && it.shown === undefined) it.shown = w.time
  const way = h.x < x ? -1 : 1
  mousePoses[2](b, x - 2, y - 7, way)
  // It turns a leaf now and then, always the same one.
  const turning = t ? (t % 6 > 5.4 ? 1 : 0) : 0
  d(ink, x - 2 + way * 5 - 3, y - 13, 9, 7)
  d(paper.light, x - 2 + way * 5 - 2, y - 12, 3, 5)
  d(paper.face, x - 2 + way * 5 + 2 - turning, y - 12 - turning, 3, 5)
  if (!hush) return
  d('#e08a80', x - 2 + way * 4, y - 20, 1, 6)
  d('#e08a80', x - 2 + way * 4 - way, y - 15, 2, 2)
}

export const rolling = (options) => ({
  kind,
  id: 'rolling',
  w: 52,
  h: high,
  page: dry,
  reach: 4,
  ...options,
})
